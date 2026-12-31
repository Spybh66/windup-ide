// The Tuning panel: a slider and a number box for each tunable, drawn with the workbench's own colors.
// It holds no state of its own. Everything it shows comes from the model.

export interface Row {
  topic: string
  whole: boolean
  value: number
  /** The value in the code, which the program started with. */
  started: number
  range: { min: number; max: number; step: number }
  /** Where the code writes the number, as `Constants.java:12`. */
  place?: string
  /** Why the number cannot be saved, or what to know about the file after saving. */
  note?: string
  /** True once this number is in the code. */
  saved: boolean
  canSave: boolean
}

export interface TuningModel {
  running(): boolean
  rows(): Row[]
  set(topic: string, value: number): void
  save(topic: string): void
  open(topic: string): void
  onChange(listener: () => void): { dispose(): void }
}

const STYLE = `
.tuning-panel { padding: 10px 16px; overflow: auto; height: 100%; box-sizing: border-box; }
.tuning-panel .tuning-group { color: var(--vscode-descriptionForeground); font-size: 0.9em; margin: 10px 0 4px; }
.tuning-panel .tuning-group:first-child { margin-top: 0; }
.tuning-panel .tuning-row { display: flex; gap: 10px; align-items: center; height: 32px; white-space: nowrap; }
.tuning-panel .tuning-name { flex: none; width: 5em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tuning-panel .tuning-row.changed .tuning-name { font-weight: 600; }
.tuning-panel input[type=range] { flex: 0 1 150px; min-width: 50px; height: 4px; appearance: none; border-radius: 2px; background: var(--vscode-scrollbarSlider-activeBackground); }
.tuning-panel input[type=range]::-webkit-slider-thumb { appearance: none; width: 14px; height: 14px; border-radius: 50%; background: var(--vscode-button-background); }
.tuning-panel input[type=range]::-moz-range-thumb { width: 14px; height: 14px; border: 0; border-radius: 50%; background: var(--vscode-button-background); }
.tuning-panel input[type=number] { width: 6.5em; box-sizing: border-box; font: inherit; padding: 2px 6px; border: 1px solid var(--vscode-input-border, transparent); border-radius: 3px; background: var(--vscode-input-background); color: var(--vscode-input-foreground); }
.tuning-panel button { font: inherit; border: 1px solid var(--vscode-button-border, transparent); border-radius: 3px; padding: 2px 10px; cursor: pointer; background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); }
.tuning-panel button.tuning-save { min-width: 9em; background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
.tuning-panel button.tuning-place { border: 0; padding: 0; background: none; color: var(--vscode-textLink-foreground); }
.tuning-panel button:disabled, .tuning-panel input:disabled { opacity: 0.5; cursor: default; }
.tuning-panel .tuning-note { color: var(--vscode-descriptionForeground); line-height: 1.4; }
/* A note stays on its line: one that moved the rows below would move them away from the pointer */
.tuning-panel .tuning-row .tuning-note { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
`
const EMPTY = 'No tunable numbers yet. While a simulation runs, each number that the program makes with Tunables.addDouble, or with a class built on it such as LoggedTunableNumber, gets a slider here.'

function make<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

/** Draws the panel into a container and keeps it in step with the model until disposed. */
export function renderTuningPanel(container: HTMLElement, model: TuningModel): { dispose(): void } {
  const style = make('style')
  style.textContent = STYLE
  const root = make('div', 'tuning-panel')
  container.append(style, root)
  let drawn: string | undefined
  let updates: Array<(row: Row) => void> = []

  function draw(rows: Row[]): void {
    root.replaceChildren()
    updates = []
    if (!rows.length) root.append(make('div', 'tuning-note', EMPTY))
    let group: string | undefined
    for (const { topic, whole } of rows) {
      const parts = topic.split('/').slice(2)
      const name = parts.pop() ?? topic
      if (parts.join('/') !== group) {
        group = parts.join('/')
        if (group) root.append(make('div', 'tuning-group', group))
      }
      const line = make('div', 'tuning-row')
      const slider = make('input')
      slider.type = 'range'
      slider.setAttribute('aria-label', `${name} slider`)
      const box = make('input')
      box.type = 'number'
      box.step = whole ? '1' : 'any'
      box.setAttribute('aria-label', name)
      slider.addEventListener('input', () => model.set(topic, slider.valueAsNumber))
      // On Enter or leaving the box, so a half-typed number does not reach the robot
      box.addEventListener('change', () => Number.isFinite(box.valueAsNumber) && model.set(topic, whole ? Math.round(box.valueAsNumber) : box.valueAsNumber))
      const reset = make('button', undefined, 'Reset')
      const save = make('button', 'tuning-save', 'Save to code')
      save.addEventListener('click', () => model.save(topic))
      const place = make('button', 'tuning-place')
      place.addEventListener('click', () => model.open(topic))
      const note = make('span', 'tuning-note')
      const label = make('div', 'tuning-name', name)
      label.title = topic
      line.append(label, slider, box, reset, save, place, note)
      root.append(line)

      let started = 0
      reset.addEventListener('click', () => model.set(topic, started))
      updates.push((row) => {
        started = row.started
        const running = model.running()
        const changed = row.value !== row.started
        line.classList.toggle('changed', changed)
        // The ends stay still under the pointer while the slider is dragged
        if (!slider.matches(':active')) {
          slider.min = String(row.range.min)
          slider.max = String(row.range.max)
          slider.step = String(row.range.step)
          slider.value = String(row.value)
        }
        if (document.activeElement !== box) box.value = String(row.value)
        slider.disabled = box.disabled = !running
        reset.disabled = !running || !changed
        reset.title = `Back to ${row.started}, the value in the code`
        save.hidden = !row.canSave
        save.disabled = !changed
        save.textContent = row.saved && !changed ? 'Saved' : 'Save to code'
        place.hidden = !row.place
        place.textContent = row.place ?? ''
        note.hidden = !row.note
        note.textContent = note.title = row.note ?? ''
      })
    }
  }

  const update = () => {
    const rows = model.rows()
    const key = rows.map((r) => r.topic).join('\n')
    if (key !== drawn) {
      drawn = key
      draw(rows)
    }
    rows.forEach((row, i) => updates[i](row))
  }
  update()
  const subscription = model.onChange(update)
  return {
    dispose() {
      subscription.dispose()
      style.remove()
      root.remove()
    }
  }
}
