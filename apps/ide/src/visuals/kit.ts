// What the visuals are built from: elements, sliders, buttons and a clock. Colors are the workbench's own.

export const STYLE = `
.lesson .lesson-visual { margin: 14px 0; padding: 10px 12px; border: 1px solid var(--vscode-widget-border, var(--vscode-textBlockQuote-border)); border-radius: 4px; }
.lesson .lesson-visual svg { display: block; width: 100%; max-width: 340px; margin: 0 auto; overflow: hidden; color: var(--vscode-foreground); }
.lesson .lesson-visual svg text { fill: currentColor; font-size: 12px; font-family: inherit; }
.lesson .lesson-visual figcaption { color: var(--vscode-descriptionForeground); font-size: 0.9em; margin-top: 8px; }
.lesson .lesson-visual .visual-row { display: flex; flex-wrap: wrap; gap: 6px 8px; align-items: center; margin-top: 8px; }
.lesson .lesson-visual .visual-row > label { display: flex; flex: 1 1 180px; gap: 8px; align-items: center; min-width: 0; }
.lesson .lesson-visual input[type=range] { flex: 1 1 60px; min-width: 60px; height: 4px; appearance: none; border-radius: 2px; background: var(--vscode-scrollbarSlider-activeBackground); }
.lesson .lesson-visual input[type=range]::-webkit-slider-thumb { appearance: none; width: 14px; height: 14px; border-radius: 50%; background: var(--vscode-button-background); }
.lesson .lesson-visual input[type=range]::-moz-range-thumb { width: 14px; height: 14px; border: 0; border-radius: 50%; background: var(--vscode-button-background); }
.lesson .lesson-visual video { display: block; width: 100%; max-width: 420px; margin: 0 auto; }
.lesson .lesson-visual canvas { display: block; width: 100%; max-width: 340px; margin: 0 auto; cursor: grab; touch-action: pan-y; }
.lesson .lesson-visual canvas.dragged { cursor: grabbing; }
.lesson .lesson-visual select { flex: 1 1 60px; min-width: 0; padding: 3px; background: var(--vscode-dropdown-background); color: var(--vscode-dropdown-foreground); border: 1px solid var(--vscode-dropdown-border, transparent); }
.lesson .lesson-visual output { min-width: 3.2em; text-align: right; font-variant-numeric: tabular-nums; }
.lesson .lesson-visual button { padding: 3px 10px; }
.lesson .lesson-visual button[aria-pressed=true] { background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
.lesson .lesson-visual :is(input, button, select):focus-visible { outline: 1px solid var(--vscode-focusBorder); outline-offset: 2px; }
.lesson .lesson-visual .visual-numbers { margin: 4px 0 0; white-space: pre-line; font-variant-numeric: tabular-nums; }
.lesson .lesson-visual .visual-says { margin: 8px 0 0; min-height: 3em; }
`

export const COLORS = {
  blue: 'var(--vscode-charts-blue)',
  orange: 'var(--vscode-charts-orange)',
  green: 'var(--vscode-charts-green)',
  red: 'var(--vscode-charts-red)',
  line: 'var(--vscode-descriptionForeground)',
  panel: 'var(--vscode-textCodeBlock-background)'
}

type Attributes = Record<string, string | number>

export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attributes: Attributes = {}, ...children: (Node | string)[]): SVGElementTagNameMap[K] {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag)
  set(element, attributes)
  element.append(...children)
  return element
}

export function set(element: Element, attributes: Attributes): void {
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value))
}

export function html<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag)
  if (className) element.className = className
  element.append(...children)
  return element
}

/** The drawing itself. Its content is told in words beside it, so a screen reader skips the shapes. */
export const drawing = (width: number, height: number, ...children: Node[]) => svg('svg', { viewBox: `0 0 ${width} ${height}`, 'aria-hidden': 'true' }, ...children)

/** An arrow from the origin of its group, `length` long, pointing up. Turn the group to point it. */
export function arrow(color: string, length: number, dashed = false): SVGGElement {
  return svg(
    'g',
    {},
    svg('line', { x1: 0, y1: 0, x2: 0, y2: -length + 8, stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': dashed ? '6 7' : 'none' }),
    svg('path', { d: `M 0 ${-length - 4} l 8 14 h -16 z`, fill: color })
  )
}

/** Turns a group counterclockwise around a point. */
export const place = (element: Element, x: number, y: number, degrees = 0) => element.setAttribute('transform', `translate(${x} ${y}) rotate(${-degrees})`)

export function slider(label: string, range: { min: number; max: number; step: number; value: number; unit?: string }, change: (value: number) => void): HTMLLabelElement & { set(value: number): void } {
  const input = html('input')
  input.type = 'range'
  for (const key of ['min', 'max', 'step', 'value'] as const) input[key] = String(range[key])
  const output = html('output')
  const say = () => {
    output.textContent = `${input.value}${range.unit ?? ''}`
    input.setAttribute('aria-valuetext', output.textContent)
  }
  say()
  input.addEventListener('input', () => {
    say()
    change(input.valueAsNumber)
  })
  return Object.assign(html('label', '', label, input, output), {
    set(value: number) {
      input.value = String(value)
      say()
    }
  })
}

export function button(label: string, run: () => void): HTMLButtonElement {
  const element = html('button', '', label)
  element.type = 'button'
  element.addEventListener('click', run)
  return element
}

/** Buttons of which one is chosen. */
export function choice<T extends string>(label: string, options: Record<T, string>, chosen: NoInfer<T>, change: (value: T) => void): HTMLElement {
  const group = html('div', 'visual-row')
  group.setAttribute('role', 'group')
  group.setAttribute('aria-label', label)
  const buttons = (Object.keys(options) as T[]).map((value) => {
    const element = button(options[value], () => {
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === element))
      change(value)
    })
    element.setAttribute('aria-pressed', String(value === chosen))
    return element
  })
  group.append(...buttons)
  return group
}

/** The sentence that says what the drawing shows now. A screen reader reads each change. */
export function says(): HTMLParagraphElement {
  const element = html('p', 'visual-says')
  element.setAttribute('aria-live', 'polite')
  return element
}

/** Sets text only when it differs, so a screen reader is not told the same thing again. */
export function say(element: HTMLElement, text: string): void {
  if (element.textContent !== text) element.textContent = text
}

export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs at once and then every few milliseconds, with the seconds since the last time. Returns what stops it. */
export function every(milliseconds: number, run: (seconds: number) => void): () => void {
  let last = performance.now()
  run(0)
  const timer = window.setInterval(() => {
    const now = performance.now()
    run((now - last) / 1000)
    last = now
  }, milliseconds)
  return () => window.clearInterval(timer)
}

export interface Clock {
  playing(): boolean
  play(): void
  pause(): void
  /** Moves to a time without playing. */
  seek(time: number): void
  dispose(): void
}

/**
 * Time from 0 to `seconds` for a drawing. It moves only after play. With reduced motion play goes to the end, and one
 * that loops has no end, so there it moves because the learner asked.
 */
export function clock(seconds: number, draw: (time: number) => void, changed: () => void = () => undefined, loop = false): Clock {
  let time = 0
  let frame: number | undefined
  let last = 0
  const stop = () => {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
  }
  const tick = (now: number) => {
    // A slow page keeps the time, and one that was in the background goes on where it was
    time += Math.min(0.5, (now - last) / 1000)
    time = loop ? time % seconds : Math.min(seconds, time)
    last = now
    frame = time < seconds ? requestAnimationFrame(tick) : undefined
    draw(time)
    if (frame === undefined) changed()
  }
  return {
    playing: () => frame !== undefined,
    play() {
      if (frame !== undefined) return
      if (time >= seconds) time = 0
      if (!loop && reducedMotion()) {
        time = seconds
        draw(time)
        return changed()
      }
      last = performance.now()
      frame = requestAnimationFrame(tick)
      changed()
    },
    pause() {
      stop()
      changed()
    },
    seek(to) {
      stop()
      time = to
      draw(time)
      changed()
    },
    dispose: stop
  }
}
