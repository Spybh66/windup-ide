import type * as vscode from 'vscode'
import { findText, parseLinks, type Link } from '@frc-dev-wasm/learn'
import { plainText } from '../plainText'
import type { Drawings } from '../visuals'
import { projectFile } from './evidence'

// Words in a step's text that mark a line in the editor or a part of a drawing while they are pointed at or have the
// focus. A click keeps the mark and goes there.

export const LINK_STYLE = `
.lesson button.lesson-word { display: inline; padding: 0; margin: 0; border: 0; border-radius: 2px; background: none; color: var(--vscode-textLink-foreground); font: inherit; text-align: inherit; text-decoration: underline dotted; text-underline-offset: 3px; cursor: pointer; }
.lesson button.lesson-word:hover, .lesson button.lesson-word:focus-visible, .lesson button.lesson-word[aria-pressed=true] { color: var(--vscode-textLink-activeForeground); text-decoration-style: solid; background: var(--vscode-editor-findMatchHighlightBackground); }
.lesson button.lesson-word:focus-visible { outline: 1px solid var(--vscode-focusBorder); outline-offset: 1px; }
`

type CodeLink = Extract<Link, { kind: 'code' }>

/** Brings the links of a step's rendered text to life. Returns what ends them and takes their marks away. */
export function connectLinks(api: typeof vscode, text: HTMLElement, source: string, drawings: Drawings): () => void {
  const { links } = parseLinks(source)
  const buttons = [...text.querySelectorAll<HTMLButtonElement>('button.lesson-word')]
  if (!buttons.length) return () => undefined
  const decoration = api.window.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: new api.ThemeColor('editor.findMatchHighlightBackground'),
    overviewRulerColor: new api.ThemeColor('editorOverviewRuler.findMatchForeground'),
    overviewRulerLane: api.OverviewRulerLane.Full
  })
  let pointed: Link | undefined
  let focused: Link | undefined
  let kept: Link | undefined
  let latest = 0

  const range = (document: vscode.TextDocument, link: CodeLink) => {
    const found = findText(document.getText(), link.text)
    return found && new api.Range(document.positionAt(found.start), document.positionAt(found.end))
  }

  // Where each file of a link was found. Typing looks here, so it costs no search of the project
  const places = new Map<string, vscode.Uri | undefined>()

  async function mark(known = false): Promise<void> {
    const mine = ++latest
    const link = pointed ?? focused ?? kept
    drawings.mark(link?.kind === 'part' ? link.part : undefined)
    let uri: vscode.Uri | undefined
    if (link?.kind === 'code') {
      uri = known && places.has(link.file) ? places.get(link.file) : await projectFile(api, link.file)
      places.set(link.file, uri)
    }
    if (mine !== latest) return
    // Only editors that are open already. Pointing at a word opens and scrolls nothing
    for (const editor of api.window.visibleTextEditors) {
      const at = link?.kind === 'code' && editor.document.uri.toString() === uri?.toString() ? range(editor.document, link) : undefined
      editor.setDecorations(decoration, at ? [at] : [])
    }
  }

  function keep(link: Link | undefined): void {
    kept = link
    for (const button of buttons) button.setAttribute('aria-pressed', String(!!link && links.get(button.dataset.link ?? '') === link))
  }

  async function go(link: CodeLink): Promise<void> {
    const uri = await projectFile(api, link.file)
    const document = uri && (await api.workspace.openTextDocument(uri).then((d) => d, () => undefined))
    const at = document && range(document, link)
    if (!at) {
      if (kept === link) keep(undefined)
      return void api.window.showInformationMessage(plainText(`Your code does not have "${link.text}" in ${link.file.split('/').pop()} yet.`))
    }
    // The focus stays on the word, so the keyboard can go on from there
    const editor = await api.window.showTextDocument(document, { preserveFocus: true })
    editor.revealRange(at, api.TextEditorRevealType.InCenterIfOutsideViewport)
    await mark()
  }

  for (const button of buttons) {
    const link = links.get(button.dataset.link ?? '')
    if (!link) continue
    button.title = link.kind === 'code' ? `Show in ${link.file.split('/').pop()}` : 'Show in the drawing'
    button.setAttribute('aria-pressed', 'false')
    const on = (event: string, run: () => void) =>
      button.addEventListener(event, () => {
        run()
        void mark()
      })
    on('mouseenter', () => (pointed = link))
    on('mouseleave', () => (pointed = undefined))
    on('focus', () => (focused = link))
    on('blur', () => (focused = undefined))
    on('click', () => {
      keep(kept === link ? undefined : link)
      if (!kept) return void (pointed = focused = undefined)
      if (link.kind === 'code') void go(link)
      else drawings.choose(link.part)
    })
  }

  const again = (edited?: vscode.TextDocument) => {
    const link = pointed ?? focused ?? kept
    if (link?.kind !== 'code' || (edited && edited.uri.toString() !== places.get(link.file)?.toString())) return
    void mark(!!edited)
  }
  const watching = [api.window.onDidChangeVisibleTextEditors(() => again()), api.workspace.onDidChangeTextDocument((e) => again(e.document))]
  return () => {
    latest = Infinity
    for (const watcher of watching) watcher.dispose()
    decoration.dispose()
  }
}
