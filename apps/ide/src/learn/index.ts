import type * as vscode from 'vscode'
import { registerCustomView, ViewContainerLocation } from '@codingame/monaco-vscode-workbench-service-override/common'
import { back, check, currentStep, exportProgress, hint, importProgress, isComplete, isStepDone, lessonState, next, renderInline, renderMarkdown, restore, type CheckResult, type Progress, type StepAction, type TestResult } from '@frc-dev-wasm/learn'
import { stopDevBridge } from '../devbridge'
import { catalog, findLesson, type CatalogLesson } from './catalog'
import { LINK_STYLE, connectLinks } from './links'
import { gather, projectFile, recordLesson, type LearnHost } from './evidence'
import { FUEL_SETTING } from '../fieldfuel'
import type { Sources } from '../robotmap/sources.ts'
import { plainText } from '../plainText'
import { VISUAL_STYLE, drawVisuals } from '../visuals'
import { createWorld } from '../visuals/world'
import { ensureRobotProject } from './project'

const FINISHED_SCHEME = 'frc-lesson-finished'

// The lesson sidebar: one step of a lesson at a time, with its checks. It opens from ?lesson=<id> in the page
// address or from the "Open Lesson" command.

const CATEGORY = 'Lessons'
export const LEARN_COMMANDS = [
  { command: 'wpilib.learn.open', title: 'Open Lesson', category: CATEGORY },
  { command: 'wpilib.learn.restart', title: 'Restart This Lesson', category: CATEGORY },
  { command: 'wpilib.learn.close', title: 'Close the Lesson', category: CATEGORY },
  { command: 'wpilib.learn.saveProgress', title: 'Save Lesson Progress to a File', category: CATEGORY },
  { command: 'wpilib.learn.loadProgress', title: 'Load Lesson Progress from a File', category: CATEGORY }
]
const VIEW_ID = 'wpilib.learn.view'
const STORAGE_PREFIX = 'frc-dev-wasm.lesson.'
// The lesson open in this tab. Opening a project reloads the page, and the lesson comes back from here.
const ACTIVE_KEY = 'frc-dev-wasm.lesson.active'
// Stored in place of a lesson id while the list of lessons is on screen
const LIST = '#list'

const STYLE = `
.lesson-pane { flex: 1; min-width: 0; height: 100%; overflow-y: auto; }
/* The testing colors belong to VS Code's Testing view, which the IDE does not load */
.lesson { --lesson-pass: var(--vscode-testing-iconPassed, #73c991); --lesson-fail: var(--vscode-testing-iconFailed, #f14c4c); padding: 12px 16px 24px; line-height: 1.5; user-select: text; overflow-wrap: break-word; }
.lesson ol, .lesson ul { padding-left: 22px; }
.lesson h1 { font-size: 1.35em; margin: 0 0 8px; }
.lesson pre { background: var(--vscode-textCodeBlock-background); padding: 8px 10px; border-radius: 4px; overflow-x: auto; white-space: pre-wrap; }
.lesson code { font-family: var(--vscode-editor-font-family); font-size: 0.95em; overflow-wrap: anywhere; }
.lesson .lesson-where { color: var(--vscode-descriptionForeground); font-size: 0.9em; margin-bottom: 8px; }
.lesson .lesson-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.lesson button { background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); border: 0; border-radius: 3px; padding: 5px 12px; cursor: pointer; font: inherit; }
.lesson button.primary { background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
.lesson button:disabled { opacity: 0.5; cursor: default; }
.lesson .lesson-result { margin: 4px 0; padding-left: 22px; position: relative; }
.lesson .lesson-result::before { position: absolute; left: 0; font-weight: bold; }
.lesson .lesson-result.pass::before { content: '\\2713'; color: var(--lesson-pass); }
.lesson .lesson-result.fail::before { content: '\\2717'; color: var(--lesson-fail); }
.lesson .lesson-tests { list-style: none; margin: 4px 0 0; padding: 0; }
.lesson .lesson-tests li { margin: 2px 0; }
.lesson .lesson-tests .passed { color: var(--lesson-pass); }
.lesson .lesson-tests .failed { color: var(--lesson-fail); }
.lesson .lesson-tests .lesson-state { margin-left: 0; }
.lesson fieldset.lesson-question { border: 1px solid var(--vscode-widget-border, var(--vscode-textBlockQuote-border)); border-radius: 4px; margin: 14px 0 0; padding: 4px 12px 10px; min-width: 0; }
.lesson .lesson-question legend { font-weight: bold; padding: 0 4px; }
.lesson .lesson-question label { display: flex; gap: 8px; align-items: baseline; margin-top: 6px; cursor: pointer; }
.lesson .lesson-question input[type=text] { box-sizing: border-box; width: 100%; margin-top: 6px; padding: 4px 6px; font: inherit; font-family: var(--vscode-editor-font-family); color: var(--vscode-input-foreground); background: var(--vscode-input-background); border: 1px solid var(--vscode-input-border, var(--vscode-widget-border)); border-radius: 2px; }
.lesson .lesson-notice { border: 1px solid var(--vscode-inputValidation-warningBorder); background: var(--vscode-inputValidation-warningBackground); padding: 8px 10px; border-radius: 4px; margin-bottom: 12px; }
.lesson button.lesson-link { background: none; color: var(--vscode-textLink-foreground); padding: 0; margin-bottom: 8px; }
.lesson .lesson-list { display: flex; flex-direction: column; gap: 6px; margin: 8px 0 18px; }
.lesson button.lesson-item { text-align: left; display: flex; gap: 10px; align-items: baseline; padding: 8px 10px; }
.lesson .lesson-item .lesson-mark { width: 1.2em; flex: none; font-weight: bold; }
.lesson .lesson-item.done .lesson-mark { color: var(--lesson-pass); }
.lesson .lesson-item .lesson-state { margin-left: auto; color: var(--vscode-descriptionForeground); font-size: 0.9em; white-space: nowrap; }
.lesson .lesson-note { color: var(--vscode-descriptionForeground); font-size: 0.9em; }
.lesson .lesson-hint { border-left: 3px solid var(--vscode-textBlockQuote-border); background: var(--vscode-textBlockQuote-background); padding: 6px 10px; margin: 8px 0; }
`

interface Open {
  entry: CatalogLesson
  progress: Progress
  results: CheckResult[]
  hints: string[]
  /** The choice made or the text typed for each question of the step on screen. */
  answers: Record<string, number | string>
  recorder: ReturnType<typeof recordLesson>
}

export function registerLearn(api: typeof vscode, host: LearnHost, sources: Sources): void {
  let open: Open | undefined
  let body: HTMLElement | undefined
  let view: { dispose(): void } | undefined
  // True while the view shows the list of lessons in place of a lesson
  let listing = false
  // True once the folder is known to have no robot project. A first visit opens an empty folder, so a folder alone is
  // no project
  let noProject = false
  const lookForProject = async (): Promise<void> => {
    const folder = api.workspace.workspaceFolders?.[0]
    const missing =
      !folder ||
      (await api.workspace.fs.stat(api.Uri.joinPath(folder.uri, 'build.gradle')).then(
        () => false,
        (error: unknown) => error instanceof api.FileSystemError && error.code === 'FileNotFound'
      ))
    if (missing === noProject) return
    noProject = missing
    render()
  }
  const world = createWorld(api, sources)
  // The text of the step on screen. It is kept while the step is, so a check does not reset its visuals
  let shown: { entry: CatalogLesson; step: string; text: HTMLElement; stop(): void } | undefined
  const forgetText = () => {
    shown?.stop()
    shown = undefined
  }
  const stepText = (entry: CatalogLesson, step: string): HTMLElement => {
    if (shown?.entry.lesson.id === entry.lesson.id && shown.step === step) return shown.text
    forgetText()
    const text = document.createElement('div')
    const source = entry.text(step)
    // renderMarkdown escapes all text of the lesson file
    text.innerHTML = renderMarkdown(source)
    const drawings = drawVisuals(text, source, { ...world, media: entry.media })
    const unlink = connectLinks(api, text, source, drawings)
    shown = {
      entry,
      step,
      text,
      stop() {
        unlink()
        drawings.dispose()
      }
    }
    return text
  }

  const stored = (id: string): unknown => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PREFIX + id) ?? 'null')
    } catch {
      // Stored progress that does not parse starts the lesson over
      return null
    }
  }

  const save = () => open && localStorage.setItem(STORAGE_PREFIX + open.entry.lesson.id, JSON.stringify(open.progress))
  const update = (progress: Progress, results: CheckResult[] = [], hints: string[] = []) => {
    if (!open) return
    const moved = progress.step !== open.progress.step
    open = { ...open, progress, results, hints, answers: moved ? {} : open.answers }
    save()
    render()
    void lookForProject()
    if (moved) openStepFile()
  }
  // A step that names a file shows it as the step opens
  const openStepFile = () => {
    const action = open && currentStep(open.entry.lesson, open.progress).actions?.find((a) => a.type === 'open')
    if (action && api.workspace.workspaceFolders?.length) void act(action)
  }

  // The lesson after this one starts from this lesson's finished code, so its checkpoint is the answer to compare with.
  // A standalone lesson has its answer in its solution folder.
  const finished = new Map<string, string>()
  api.workspace.registerTextDocumentContentProvider(FINISHED_SCHEME, { provideTextDocumentContent: (uri) => finished.get(uri.path) ?? '' })
  const finishedFiles = (entry: CatalogLesson): { files: string[]; text(file: string): string | undefined } | undefined => {
    if (entry.lesson.standalone) return { files: (entry.lesson.checkpoint ?? []).filter((file) => ![undefined, entry.checkpoint(file)].includes(entry.solution(file))), text: entry.solution }
    const entries = catalog().filter((other) => other.track === entry.track)
    const following = entries[entries.findIndex((other) => other.lesson.id === entry.lesson.id) + 1]
    return following?.lesson.checkpoint?.length ? { files: following.lesson.checkpoint, text: following.checkpoint } : undefined
  }
  async function compareWithFinished(): Promise<void> {
    if (!open) return
    const answer = finishedFiles(open.entry)
    if (!answer) return
    // The file the step is about, when the answer has it
    const step = currentStep(open.entry.lesson, open.progress)
    const named = [...(step.actions ?? []), ...(step.checks ?? [])].flatMap((item) => ('file' in item && typeof item.file === 'string' ? [item.file] : []))
    const file = named.find((name) => answer.files.includes(name)) ?? answer.files[0]
    const text = answer.text(file)
    const mine = await projectFile(api, file)
    if (text === undefined || !mine) return
    const own = await api.workspace.fs.readFile(mine).then(
      (bytes) => new TextDecoder().decode(bytes),
      () => undefined
    )
    if (own === undefined) return void api.window.showWarningMessage(plainText(`The project has no ${file.slice(file.lastIndexOf('/') + 1)} to compare.`))
    await api.workspace.saveAll(false)
    const PACKAGE = /^package\s+[\w.]+\s*;/m
    const ownPackage = PACKAGE.exec(own)?.[0]
    const name = file.slice(file.lastIndexOf('/') + 1)
    const path = `/${open.entry.lesson.id}/${name}`
    finished.set(path, ownPackage ? text.replace(PACKAGE, ownPackage) : text)
    await api.commands.executeCommand('vscode.diff', mine, api.Uri.from({ scheme: FINISHED_SCHEME, path }), `${name}: yours, and the finished lesson`)
  }

  async function act(action: StepAction): Promise<void> {
    if (action.type === 'simulate') {
      await api.workspace.saveAll(false)
      return void (await host.simulate())
    }
    if (action.type === 'enable') return void (await api.commands.executeCommand(action.mode === 'teleop' ? 'wpilib.ds.enableTeleop' : 'wpilib.ds.enableAutonomous'))
    if (action.type === 'fuel') return void (await api.workspace.getConfiguration().update(FUEL_SETTING, true, api.ConfigurationTarget.Global))
    if (action.type === 'keyboard') return void (await api.commands.executeCommand('wpilib.ds.toggleKeyboard', true))
    if (action.type === 'layout') {
      const layout = open?.entry.layout(action.name)
      if (!layout) return void api.window.showWarningMessage('This lesson is missing the layout it should open.')
      return host.showLayout(layout)
    }
    if (action.type === 'add') return void (await addFile(action))
    const uri = await projectFile(api, action.file)
    if (!uri) return void api.window.showWarningMessage('Open a robot project first: this lesson works on its files.')
    const editor = await api.window.showTextDocument(uri, { preview: false }).then(undefined, () => undefined)
    if (!editor) return void api.window.showWarningMessage(`The project does not have this lesson's file yet. Select Start with this lesson's code on the lesson's first step.`)
    if (action.type === 'open') {
      if (action.line) editor.revealRange(new api.Range(action.line - 1, 0, action.line - 1, 0), api.TextEditorRevealType.InCenter)
      return
    }
    const at = editor.document.getText().indexOf(action.after)
    if (at === -1) return void api.window.showWarningMessage('The place for this code was not found. Type it in by hand.')
    const line = editor.document.positionAt(at + action.after.length).line
    await editor.edit((edit) => edit.insert(new api.Position(line + 1, 0), `${action.text}\n`))
  }

  // Never replaces a file: the learner may have changed it since it was added
  async function addFile(action: Extract<StepAction, { type: 'add' }>): Promise<void> {
    const folder = api.workspace.workspaceFolders?.[0]
    const text = open?.entry.starter(action.from)
    if (!folder) return void api.window.showWarningMessage('Open a robot project first: this lesson works on its files.')
    if (text === undefined) return void api.window.showWarningMessage('This lesson is missing the file it should add.')
    const uri = api.Uri.joinPath(folder.uri, action.file)
    const exists = await api.workspace.fs.stat(uri).then(
      () => true,
      () => false
    )
    if (!exists) await api.workspace.fs.writeFile(uri, new TextEncoder().encode(text))
    await api.window.showTextDocument(uri, { preview: false })
    if (exists) void api.window.showInformationMessage('The project already has this file, so it was left as it is.')
  }

  // For a learner who skipped the earlier lessons. Their own files are kept, as text, in lesson-backup.
  async function useCheckpoint(): Promise<void> {
    const folder = api.workspace.workspaceFolders?.[0]
    const files = open?.entry.lesson.checkpoint ?? []
    if (!open || !folder || !files.length) return
    const { entry } = open
    const nameOf = (file: string) => file.slice(file.lastIndexOf('/') + 1)
    // Two files of one name in different folders must not share a backup
    const backupName = (file: string) => (files.filter((other) => nameOf(other) === nameOf(file)).length > 1 ? file.replace(/^src\/main\/java\//, '').replaceAll('/', '.') : nameOf(file))
    // Handed-out files are the same in every lesson, so the question counts only the learner's own files
    const own = files.filter((file) => !entry.shared(file))
    const choice = await api.window.showWarningMessage(
      `Replace ${own.length > 3 ? `${own.length} files of the project` : own.map(nameOf).join(' and ')} with the code as it stands at the start of this lesson?`,
      { modal: true, detail: `${entry.lesson.standalone ? 'This lesson has a program of its own.' : 'Use this if you have not done the earlier lessons.'} Your own files are kept in the lesson-backup folder of the project.${own.length < files.length ? ' The files this track hands out are added too.' : ''}` },
      'Replace'
    )
    if (choice !== 'Replace') return
    await api.workspace.saveAll(false)
    // A new visitor's folder is empty, and the lesson's files alone do not build
    if (!(await ensureRobotProject(api, folder.uri, entry.checkpoint('build.gradle'), files))) void api.window.showWarningMessage('The files of a robot project could not be added, so the code may not build. Use Create a New Project, then start the lesson again.')
    const read = (uri: vscode.Uri) =>
      api.workspace.fs.readFile(uri).then(
        (bytes) => new TextDecoder().decode(bytes),
        () => undefined
      )
    // Each file goes where the project already has it, and keeps that file's package line. A file the project
    // lacks goes to the path the lesson names, so a project with a folder per mechanism keeps its shape.
    const PACKAGE = /^package\s+[\w.]+\s*;/m
    const backup = api.Uri.joinPath(folder.uri, 'lesson-backup')
    let first: vscode.Uri | undefined
    const changes: { uri: vscode.Uri; old: string | undefined; text: string; backup: string }[] = []
    for (const file of files) {
      const text = entry.checkpoint(file)
      if (text === undefined) continue
      // A handed-out file belongs at its own path with its own package, and is skipped when the project has it already
      const handedOut = entry.shared(file)
      const uri = handedOut ? api.Uri.joinPath(folder.uri, file) : ((await projectFile(api, file)) ?? api.Uri.joinPath(folder.uri, file))
      const old = await read(uri)
      if (handedOut && old === text) continue
      if (!handedOut) first ??= uri
      const ownPackage = handedOut ? undefined : PACKAGE.exec(old ?? '')?.[0]
      changes.push({ uri, old, text: ownPackage ? text.replace(PACKAGE, ownPackage) : text, backup: backupName(file) })
    }
    // Every backup is made before the first file changes, and a write that fails puts back the ones before it: half of
    // one program and half of another does not build
    const written: typeof changes = []
    try {
      for (const change of changes) {
        if (change.old === undefined) continue
        await api.workspace.fs.createDirectory(backup)
        // An earlier backup is the learner's older work, so it is never written over
        let copy = api.Uri.joinPath(backup, `${change.backup}.txt`)
        for (let n = 2; (await read(copy)) !== undefined; n++) copy = api.Uri.joinPath(backup, `${change.backup}.${n}.txt`)
        await api.workspace.fs.writeFile(copy, new TextEncoder().encode(change.old))
      }
      for (const change of changes) {
        if (change.old === undefined) await api.workspace.fs.createDirectory(api.Uri.joinPath(change.uri, '..'))
        written.push(change)
        await api.workspace.fs.writeFile(change.uri, new TextEncoder().encode(change.text))
      }
    } catch (error) {
      let restored = true
      for (const { uri, old } of written) {
        const undo = old === undefined ? api.workspace.fs.delete(uri) : api.workspace.fs.writeFile(uri, new TextEncoder().encode(old))
        await undo.then(undefined, async () => {
          if ((await read(uri)) !== old) restored = false
        })
      }
      const reason = error instanceof Error ? error.message : String(error)
      return void api.window.showErrorMessage(plainText(`The lesson's code could not be written. ${restored ? 'Your files are as they were.' : 'Some files may have changed: your own are in the lesson-backup folder.'} ${reason}`))
    }
    if (first) await api.window.showTextDocument(first, { preview: false })
  }

  const actionLabel = (action: StepAction): string =>
    ({ open: 'Show the file', insert: 'Add the code for me', add: 'Add the file for me', simulate: 'Simulate', enable: action.type === 'enable' && action.mode === 'autonomous' ? 'Enable autonomous' : 'Enable teleop', keyboard: 'Use the keyboard as a gamepad', fuel: 'Put fuel on the field', layout: 'Open AdvantageScope' })[action.type]

  // Progress lives in this browser's storage. A file carries it to another browser or computer.
  function saveProgress(): void {
    const saved: Record<string, Progress> = {}
    for (const entry of catalog()) {
      const value = stored(entry.lesson.id)
      if (value) saved[entry.lesson.id] = restore(entry.lesson, value)
    }
    if (!Object.keys(saved).length) return void api.window.showInformationMessage('There is no lesson progress to save yet.')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([exportProgress(saved)], { type: 'application/json' }))
    link.download = `lesson-progress-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  }
  async function applyProgress(text: string): Promise<void> {
    const result = importProgress(text, catalog().map((entry) => entry.lesson))
    if ('problem' in result) return void api.window.showErrorMessage(plainText(result.problem))
    const ids = Object.keys(result.progress)
    if (!ids.length) return void api.window.showWarningMessage('The file has no progress for the lessons of this site.')
    const replaced = ids.filter((id) => stored(id)).length
    if (replaced) {
      const choice = await api.window.showWarningMessage(`Replace the progress of ${replaced} ${replaced === 1 ? 'lesson' : 'lessons'} in this browser with the file's?`, { modal: true }, 'Replace')
      if (choice !== 'Replace') return
    }
    for (const id of ids) localStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(result.progress[id]))
    if (open && result.progress[open.entry.lesson.id]) open = { ...open, progress: result.progress[open.entry.lesson.id], results: [], hints: [] }
    render()
    void api.window.showInformationMessage(
      plainText(`Loaded the progress of ${ids.length} ${ids.length === 1 ? 'lesson' : 'lessons'}.${result.skipped ? ` ${result.skipped} in the file are not lessons of this site and were left out.` : ''}`)
    )
  }
  function loadProgress(): void {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json,application/json'
    input.addEventListener('change', () => {
      const file = input.files?.[0]
      if (file) void file.text().then(applyProgress)
    })
    input.click()
  }

  function renderList(): void {
    forgetText()
    if (!body) return
    const root = document.createElement('div')
    root.className = 'lesson'
    const tracks = new Map<string, CatalogLesson[]>()
    for (const entry of catalog()) tracks.set(entry.track, [...(tracks.get(entry.track) ?? []), entry])
    for (const [track, entries] of tracks) {
      const title = document.createElement('h1')
      title.textContent = track
      const list = document.createElement('div')
      list.className = 'lesson-list'
      entries.forEach((entry, index) => {
        const state = lessonState(entry.lesson, stored(entry.lesson.id))
        const item = document.createElement('button')
        item.className = `lesson-item ${state}`
        const mark = document.createElement('span')
        mark.className = 'lesson-mark'
        mark.textContent = state === 'done' ? '\u2713' : String(index + 1)
        const name = document.createElement('span')
        name.textContent = entry.lesson.title
        const note = document.createElement('span')
        note.className = 'lesson-state'
        note.textContent = { new: '', started: 'In progress', done: 'Done' }[state]
        item.append(mark, name, note)
        item.addEventListener('click', () => show(entry))
        list.append(item)
      })
      root.append(title, list)
    }
    const files = document.createElement('div')
    files.className = 'lesson-row'
    for (const [label, run] of [
      ['Save progress to a file', saveProgress],
      ['Load progress from a file', loadProgress]
    ] as const) {
      const element = document.createElement('button')
      element.textContent = label
      element.addEventListener('click', () => void run())
      files.append(element)
    }
    const note = document.createElement('p')
    note.className = 'lesson-note'
    note.textContent = 'Progress is kept in this browser. A file takes it to another computer. Your code is not in the file: use Git or download the project for that.'
    root.append(files, note)
    body.replaceChildren(root)
  }

  // Test names and messages come from the project, so they are set as text
  function testList(tests: TestResult[]): HTMLElement {
    const list = document.createElement('ul')
    list.className = 'lesson-tests'
    for (const test of tests) {
      const item = document.createElement('li')
      const mark = document.createElement('span')
      mark.className = test.state
      mark.textContent = { passed: '\u2713', failed: '\u2717', skipped: '\u2013' }[test.state]
      item.append(mark, ` ${test.name}${test.state === 'skipped' ? ' (skipped)' : ''}`)
      if (test.message) {
        const message = document.createElement('div')
        message.className = 'lesson-state'
        message.textContent = test.message
        item.append(message)
      }
      list.append(item)
    }
    return list
  }

  function render(): void {
    if (listing) return renderList()
    if (!body || !open) return
    const { entry, progress, results, hints, answers } = open
    const { lesson } = entry
    const step = currentStep(lesson, progress)
    const done = isStepDone(lesson, progress)
    const last = progress.step === lesson.steps.length - 1

    const root = document.createElement('div')
    root.className = 'lesson'
    const all = document.createElement('button')
    all.className = 'lesson-link'
    all.textContent = '\u2039 All lessons'
    all.addEventListener('click', showList)
    root.append(all)
    const where = document.createElement('div')
    where.className = 'lesson-where'
    where.textContent = `${lesson.title} · step ${progress.step + 1} of ${lesson.steps.length}`
    if (noProject) {
      const notice = document.createElement('div')
      notice.className = 'lesson-notice'
      const words = document.createElement('div')
      words.textContent = `This lesson changes a robot project, and none is open. Create one from the ${lesson.template ?? 'Timed Robot'} template, or open one you have. The lesson comes back when the project opens.${lesson.checkpoint?.length && api.workspace.workspaceFolders?.length ? " Start with this lesson's code, on the first step, makes one too." : ''}`
      const buttons = document.createElement('div')
      buttons.className = 'lesson-row'
      for (const [label, command] of [
        ['Create a project', 'wpilibcore.createNewProject'],
        ['Open a project', 'wpilib.openRobotProject']
      ]) {
        const element = document.createElement('button')
        element.textContent = label
        element.addEventListener('click', () => void api.commands.executeCommand(command))
        buttons.append(element)
      }
      notice.append(words, buttons)
      root.append(where, notice)
    } else root.append(where)
    root.append(stepText(entry, step.id))

    const button = (label: string, run: () => void | Promise<void>, primary = false, disabled = false) => {
      const element = document.createElement('button')
      element.textContent = label
      element.disabled = disabled
      if (primary) element.className = 'primary'
      element.addEventListener('click', () => void run())
      return element
    }
    const row = (...children: HTMLElement[]) => {
      const element = document.createElement('div')
      element.className = 'lesson-row'
      element.append(...children)
      if (children.length) root.append(element)
    }

    const actions = step.actions ?? []
    // With several files to show, each button names its own
    const several = actions.filter((action) => action.type === 'open').length > 1
    row(...actions.map((action) => button(several && action.type === 'open' ? `Show ${action.file.slice(action.file.lastIndexOf('/') + 1)}` : actionLabel(action), () => act(action))))
    if (progress.step === 0 && lesson.checkpoint?.length && api.workspace.workspaceFolders?.length) row(button("Start with this lesson's code", useCheckpoint))

    for (const [index, item] of (step.checks ?? []).entries()) {
      if (item.type !== 'question' && item.type !== 'answer') continue
      const box = document.createElement('fieldset')
      box.className = 'lesson-question'
      const legend = document.createElement('legend')
      legend.innerHTML = renderInline(item.question)
      box.append(legend)
      if (item.type === 'answer') {
        const input = document.createElement('input')
        input.type = 'text'
        input.spellcheck = false
        input.autocomplete = 'off'
        input.setAttribute('aria-label', item.question)
        input.value = String(answers[item.question] ?? '')
        input.addEventListener('input', () => (answers[item.question] = input.value))
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') void runCheck()
        })
        box.append(input)
      } else item.choices.forEach((choice, place) => {
        const label = document.createElement('label')
        const input = document.createElement('input')
        input.type = 'radio'
        input.name = `lesson-question-${index}`
        input.checked = answers[item.question] === place
        input.addEventListener('change', () => (answers[item.question] = place))
        const words = document.createElement('span')
        words.innerHTML = renderInline(choice)
        label.append(input, words)
        box.append(label)
      })
      root.append(box)
    }

    for (const text of hints) {
      const element = document.createElement('div')
      element.className = 'lesson-hint'
      element.innerHTML = renderMarkdown(text)
      root.append(element)
    }
    // Two checks on one device give the same advice when the device is missing: it is shown once
    // Offered only after a check has failed, so it is help for someone stuck and not the first thing to reach for
    // Results are in the order of the step's checks, and a question has no code to compare
    // Finding the bug is the lesson, so there the answer waits until the hints are used up
    const mayCompare = !lesson.standalone || (!!step.hints?.length && hints.length >= step.hints.length)
    if (mayCompare && results.some((result, i) => !result.passed && !['question', 'answer'].includes(step.checks?.[i]?.type ?? '')) && finishedFiles(entry)) row(button('Compare with the finished code', compareWithFinished))
    for (const result of results.filter((r, i) => results.findIndex((other) => other.message === r.message) === i)) {
      const element = document.createElement('div')
      element.className = `lesson-result ${result.passed ? 'pass' : 'fail'}`
      element.innerHTML = renderInline(result.message)
      if (result.tests) element.append(testList(result.tests))
      root.append(element)
    }
    if (last && isComplete(lesson, progress)) {
      const element = document.createElement('p')
      const entries = catalog().filter((other) => other.track === entry.track)
      const following = entries[entries.findIndex((other) => other.lesson.id === lesson.id) + 1]
      element.textContent = following ? 'Lesson complete.' : 'Lesson complete. That was the last lesson of this track.'
      root.append(element)
      if (following) row(button(`Next lesson: ${following.lesson.title}`, () => show(following), true))
    }

    const hasChecks = !!step.checks?.length
    row(
      button('Back', () => update(back(progress)), false, progress.step === 0),
      ...(hasChecks ? [button(done ? 'Check again' : 'Check', runCheck, !done)] : []),
      ...(step.hints?.length ? [button('Hint', () => (({ progress: p, hints: h }) => update(p, results, h))(hint(lesson, progress)), false, hints.length >= step.hints.length)] : []),
      ...(last ? [] : [button('Next', () => update(next(lesson, progress)), done, !done)])
    )
    body.replaceChildren(root)
  }

  async function runCheck(): Promise<void> {
    if (!open) return
    const { entry, progress, answers, recorder } = open
    const evidence = await gather(api, host, currentStep(entry.lesson, progress), recorder.samples(), recorder.seen())
    // Gathering can take a whole build. A learner who moved to another step or lesson meanwhile keeps where they are.
    if (!open || open.entry !== entry || open.progress.step !== progress.step) return
    const outcome = check(entry.lesson, progress, { ...evidence, answers })
    update(outcome.progress, outcome.results, open.hints)
  }

  function show(entry: CatalogLesson, fresh = false): void {
    stopDevBridge()
    open?.recorder.dispose()
    listing = false
    const saved = fresh ? null : stored(entry.lesson.id)
    open = { entry, progress: restore(entry.lesson, saved), results: [], hints: [], answers: {}, recorder: recordLesson(entry.lesson) }
    save()
    sessionStorage.setItem(ACTIVE_KEY, entry.lesson.id)
    ensureView()
    render()
    void api.commands.executeCommand(`${VIEW_ID}.focus`)
    openStepFile()
  }

  function showList(): void {
    stopDevBridge()
    listing = true
    sessionStorage.setItem(ACTIVE_KEY, LIST)
    ensureView()
    render()
    void api.commands.executeCommand(`${VIEW_ID}.focus`)
  }

  function ensureView(): void {
    if (!view) {
      view = registerCustomView({
        id: VIEW_ID,
        name: 'Lesson',
        location: ViewContainerLocation.AuxiliaryBar,
        default: true,
        renderBody(container) {
          const style = document.createElement('style')
          style.textContent = STYLE + VISUAL_STYLE + LINK_STYLE
          body = document.createElement('div')
          // The pane lays its content out as a flex row: without this the view takes the width of its longest line
          body.className = 'lesson-pane'
          container.append(style, body)
          render()
          return {
            dispose() {
              body = undefined
              forgetText()
            }
          }
        }
      })
    }
  }

  api.commands.registerCommand('wpilib.learn.open', showList)
  // The way in for someone who does not know the command palette
  if (catalog().length) {
    const item = api.window.createStatusBarItem(api.StatusBarAlignment.Left, 98)
    item.text = '$(mortar-board) Lessons'
    item.tooltip = 'Learn Java and FRC programming step by step'
    item.command = 'wpilib.learn.open'
    item.show()
  }
  api.commands.registerCommand('wpilib.learn.restart', () => {
    if (open) show(open.entry, true)
  })
  api.commands.registerCommand('wpilib.learn.saveProgress', saveProgress)
  api.commands.registerCommand('wpilib.learn.loadProgress', loadProgress)
  api.commands.registerCommand('wpilib.learn.close', () => {
    open?.recorder.dispose()
    open = undefined
    listing = false
    sessionStorage.removeItem(ACTIVE_KEY)
    view?.dispose()
    view = undefined
  })
  api.workspace.onDidChangeWorkspaceFolders(lookForProject)
  const builds = api.workspace.createFileSystemWatcher('**/build.gradle', false, true)
  builds.onDidCreate(lookForProject)
  builds.onDidDelete(lookForProject)
  void lookForProject()

  const wanted = new URLSearchParams(window.location.search).get('lesson') ?? sessionStorage.getItem(ACTIVE_KEY)
  const entry = wanted ? findLesson(wanted) : undefined
  if (entry) show(entry)
  else if (wanted === LIST || new URLSearchParams(window.location.search).has('lessons')) showList()
}
