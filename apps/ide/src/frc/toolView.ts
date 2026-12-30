import { IEditorGroupsService, IEditorService, ILayoutService, StandaloneServices } from '@codingame/monaco-vscode-api'
import type { IEditorGroup } from '@codingame/monaco-vscode-api'
import {
  SimpleEditorInput,
  SimpleEditorPane,
  registerEditorPane
} from '@codingame/monaco-vscode-workbench-service-override/common'
import { EditorActivation } from '@codingame/monaco-vscode-api/vscode/vs/platform/editor/common/editor'
import { GroupDirection } from '@codingame/monaco-vscode-api/vscode/vs/workbench/services/editor/common/editorGroupsService'
import { forwardKeys } from './toolKeys'

// The workbench detaches a pane's DOM whenever another editor is shown, which reloads an
// iframe inside it and loses the tool's state (a WebAssembly program does not survive it). So each
// input owns an iframe in the workbench container that follows the pane's placeholder while the
// tab is visible. In the container, the command palette, menus and dialogs stay above it.
const HIDDEN = 'position:fixed;z-index:1;border:0;visibility:hidden'
// A tool page in the frame reads this to draw less while its tab is not shown (wpiguiHidden).
const HIDDEN_ATTRIBUTE = 'data-hidden'

const inputs = new Map<string, FrameInput>()

export class FrameInput extends SimpleEditorInput {
  readonly frame = document.createElement('iframe')

  constructor(
    readonly key: string,
    name: string,
    /** The least size the page works at. In a smaller tab the page is drawn at this size and scaled down. */
    private readonly least = { width: 0, height: 0 }
  ) {
    super(undefined)
    this.setName(name)
    this.frame.title = name
    this.frame.style.cssText = HIDDEN
    this.frame.toggleAttribute(HIDDEN_ATTRIBUTE, true)
    StandaloneServices.get(ILayoutService).mainContainer.append(this.frame)
    forwardKeys(this.frame)
  }

  get typeId(): string {
    return FramePane.ID
  }

  override matches(other: unknown): boolean {
    return other instanceof FrameInput && other.key === this.key
  }

  showOver(placeholder: HTMLElement) {
    const style = this.frame.style
    let frameId = 0
    let last = ''
    this.frame.toggleAttribute(HIDDEN_ATTRIBUTE, false)
    const follow = () => {
      const { left, top, width, height } = placeholder.getBoundingClientRect()
      const box = `${left} ${top} ${width} ${height}`
      if (box !== last) {
        last = box
        const scale = Math.min(1, width / this.least.width, height / this.least.height)
        const fit = scale > 0 && scale < 1 ? `width:${width / scale}px;height:${height / scale}px;transform-origin:0 0;transform:scale(${scale})` : `width:${width}px;height:${height}px`
        style.cssText = `position:fixed;z-index:1;border:0;left:${left}px;top:${top}px;${fit}`
      }
      frameId = requestAnimationFrame(follow)
    }
    follow()
    return {
      dispose: () => {
        cancelAnimationFrame(frameId)
        style.visibility = 'hidden'
        this.frame.toggleAttribute(HIDDEN_ATTRIBUTE, true)
      }
    }
  }

  close(): void {
    // The next tab may take the focus only from the tool, not from the shell someone types in
    const preserveFocus = document.activeElement !== this.frame
    for (const group of StandaloneServices.get(IEditorGroupsService).groups) void group.closeEditor(this, { preserveFocus })
  }

  override dispose(): void {
    if (inputs.get(this.key) === this) inputs.delete(this.key)
    this.frame.remove()
    super.dispose()
  }
}

class FramePane extends SimpleEditorPane {
  static readonly ID = 'frc.frame'
  private placeholder?: HTMLElement

  constructor(group: IEditorGroup) {
    super(FramePane.ID, group)
  }

  initialize(): HTMLElement {
    this.placeholder = document.createElement('div')
    this.placeholder.style.cssText = 'width:100%;height:100%'
    return this.placeholder
  }

  async renderInput(input: unknown) {
    if (!(input instanceof FrameInput) || !this.placeholder) return { dispose() {} }
    return input.showOver(this.placeholder)
  }

  override focus(): void {
    if (this.input instanceof FrameInput) this.input.frame.contentWindow?.focus()
  }
}

registerEditorPane('frc-frame-pane', 'WPILib Tool', FramePane, [FrameInput])

// Without PRESERVE the group of the new tab becomes the active one, and the next tool would open over it
const ASIDE = { pinned: true, preserveFocus: true, activation: EditorActivation.PRESERVE }

// Where a tab goes so that it does not cover the editor in use: its own group when another one holds editors too,
// else an empty group, else another group or a new one on the right. An open tab is moved there.
function groupBeside(input: FrameInput): IEditorGroup {
  const service = StandaloneServices.get(IEditorGroupsService)
  const home = service.groups.find((group) => group.contains(input))
  const others = service.groups.filter((group) => group !== (home ?? service.activeGroup))
  if (home && (home.count === 1 || others.some((group) => group.count > 0))) return home
  const target = others.find((group) => group.count === 0) ?? others[0] ?? service.addGroup(home ?? service.activeGroup, GroupDirection.RIGHT)
  if (home) home.moveEditor(input, target, ASIDE)
  return target
}

// Shows the tab for key, creating its input the first time. An open tab keeps its page. With `beside`, the tab goes
// next to the editor in use, which keeps the focus.
export async function openFrame(key: string, create: () => FrameInput, beside = false): Promise<FrameInput> {
  let input = inputs.get(key)
  if (!input) {
    input = create()
    inputs.set(key, input)
  }
  await StandaloneServices.get(IEditorService).openEditor(input, beside ? ASIDE : { pinned: true }, beside ? groupBeside(input) : undefined)
  return input
}

class ToolInput extends FrameInput {
  constructor(url: string, name: string) {
    super(`tool:${url}`, name)
    this.frame.src = url
  }
}

export async function openTool(url: string, name: string): Promise<void> {
  await openFrame(`tool:${url}`, () => new ToolInput(url, name))
}
