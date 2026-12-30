import type { Visual } from '@frc-dev-wasm/learn'
import { COLORS, button, clock, drawing, html, say, says, set, slider, svg } from './kit'
import { DRIVE, driveToTarget } from './math'

const SAYS = {
  creeps: 'Too low: the last part takes very long, because a small error gives almost no speed.',
  stops: 'A clean stop: fast while it is far away, slow as it comes close.',
  overshoots: 'Too high: it is still fast at the target, goes past it and has to come back.'
}

/** A robot that drives to a target with speed = error * kP, and the curve of the same drive. */
export function proportional(box: HTMLElement, { numbers }: Visual): () => void {
  let run = driveToTarget(numbers.kp ?? 0.8)
  const [left, top, width, height] = [22, 74, 212, 96]
  // Room for the overshoot above the target
  const across = (meters: number) => left + (meters / (DRIVE.distance * 1.4)) * width
  const up = (meters: number) => top + height - (meters / (DRIVE.distance * 1.4)) * height
  const robot = svg('rect', { y: 18, width: 30, height: 20, rx: 4, fill: COLORS.blue })
  const curve = svg('path', { fill: 'none', stroke: COLORS.blue, 'stroke-width': 2.5 })
  const dot = svg('circle', { r: 5, fill: COLORS.blue })
  box.append(
    drawing(
      240,
      190,
      svg('line', { x1: 4, y1: 40, x2: 236, y2: 40, stroke: COLORS.line }),
      svg('line', { x1: across(DRIVE.distance), y1: 12, x2: across(DRIVE.distance), y2: 44, stroke: COLORS.orange, 'stroke-width': 2 }),
      svg('text', { x: across(DRIVE.distance), y: 56, 'text-anchor': 'middle' }, 'Target'),
      robot,
      svg('path', { d: `M ${left} ${top} v ${height} h ${width}`, fill: 'none', stroke: COLORS.line }),
      svg('line', { x1: left, y1: up(DRIVE.distance), x2: left + width, y2: up(DRIVE.distance), stroke: COLORS.orange, 'stroke-dasharray': '5 5' }),
      svg('text', { x: left - 6, y: top + 10, 'text-anchor': 'end' }, 'm'),
      svg('text', { x: left + width, y: top + height + 15, 'text-anchor': 'end' }, `${DRIVE.seconds} s`),
      curve,
      dot
    )
  )
  const words = says()
  const show = (time: number) => {
    const position = run.positions[Math.min(run.positions.length - 1, Math.round(time / DRIVE.step))]
    // The front of the robot is what reaches the target
    set(robot, { x: across(position) - 30 })
    set(dot, { cx: left + (time / DRIVE.seconds) * width, cy: up(position) })
  }
  const time = clock(DRIVE.seconds, show, () => (play.textContent = time.playing() ? 'Pause' : 'Drive'))
  const play = button('Drive', () => (time.playing() ? time.pause() : time.play()))
  const change = (kP: number) => {
    run = driveToTarget(kP)
    curve.setAttribute('d', run.positions.map((p, i) => `${i ? 'L' : 'M'} ${(left + (i / (run.positions.length - 1)) * width).toFixed(1)} ${up(p).toFixed(1)}`).join(' '))
    say(words, SAYS[run.outcome])
    time.seek(0)
  }
  box.append(html('div', 'visual-row', slider('kP', { min: 0.2, max: 6, step: 0.1, value: numbers.kp ?? 0.8 }, change), play), words, html('p', 'lesson-note', 'The best kP for your robot is another number than here.'))
  change(numbers.kp ?? 0.8)
  return time.dispose
}
