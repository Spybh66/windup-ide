import type { Visual } from '@frc-dev-wasm/learn'
import { COLORS, button, clock, drawing, html, say, says, set, slider, svg } from './kit'
import { stepAt, totalSeconds } from './math'

/** The steps of a command one after another, each as wide as it is long. */
export function commandTimeline(box: HTMLElement, { steps }: Visual): () => void {
  const total = totalSeconds(steps)
  const row = 26
  const [left, width] = [3, 234]
  const at = (seconds: number) => left + (seconds / total) * width
  let start = 0
  const bars = steps.map((step, i) => {
    const bar = svg('rect', { x: at(start), y: i * row + 4, width: Math.max(3, (step.seconds / total) * width - 2), height: row - 6, rx: 3 })
    // A name that is wider than what is left of the drawing stands before its bar
    const before = at(start) + 12 + step.name.length * 7 > left + width
    const name = svg('text', { x: at(start) + (before ? -5 : 6), y: i * row + 19, 'text-anchor': before ? 'end' : 'start' }, step.name)
    start += step.seconds
    return { bar, name }
  })
  const height = steps.length * row + 6
  const cursor = svg('line', { y1: 0, y2: height, stroke: COLORS.red, 'stroke-width': 2 })
  box.append(drawing(240, height, ...bars.flatMap(({ bar, name }) => [bar, name]), cursor))
  const words = says()
  const show = (time: number) => {
    const { index } = stepAt(steps, time)
    bars.forEach(({ bar }, i) => set(bar, { fill: i === index ? COLORS.blue : COLORS.panel, 'fill-opacity': i === index ? 0.45 : 1, stroke: i === index ? COLORS.blue : COLORS.line }))
    set(cursor, { x1: at(time), x2: at(time) })
    scrub.set(Math.round(time * 10) / 10)
    say(words, `${index + 1}. ${steps[index].name}: ${steps[index].does}`)
  }
  const scrub = slider('Time', { min: 0, max: Math.round(total * 10) / 10, step: 0.1, value: 0, unit: ' s' }, (value) => time.seek(value))
  const time = clock(total, show, () => (play.textContent = time.playing() ? 'Pause' : 'Play'))
  const play = button('Play', () => (time.playing() ? time.pause() : time.play()))
  box.append(html('div', 'visual-row', scrub, play), words)
  show(0)
  return time.dispose
}
