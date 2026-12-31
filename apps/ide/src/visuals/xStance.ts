import type { Visual } from '@frc-dev-wasm/learn'
import { COLORS, arrow, button, choice, clock, drawing, html, place, say, says, slider, svg } from './kit'
import { CROSSED, STRAIGHT, onScreen, slide } from './math'

const CORNERS = [[-26, -26], [26, -26], [-26, 26], [26, 26]]

/** A robot that is pushed, with its wheels straight or crossed. */
export function xStance(box: HTMLElement, { numbers }: Visual): () => void {
  let push = numbers.push ?? 0
  let wheels = STRAIGHT
  const [x, y] = [120, 120]
  const tires = CORNERS.map(() => svg('rect', { x: -5, y: -12, width: 10, height: 24, rx: 3, fill: COLORS.orange }))
  const robot = svg('g', {}, svg('rect', { x: -40, y: -40, width: 80, height: 80, rx: 6, fill: COLORS.panel, stroke: 'currentColor', 'stroke-width': 2 }), svg('rect', { x: -40, y: -46, width: 80, height: 7, rx: 2, fill: 'currentColor' }), ...tires)
  const pusher = arrow(COLORS.red, 34)
  box.append(drawing(240, 240, svg('rect', { x: 2, y: 2, width: 236, height: 236, rx: 4, fill: 'none', stroke: COLORS.line }), robot, pusher))
  const words = says()
  const show = (time: number) => {
    const { direction, amount } = slide(push, wheels)
    const moved = onScreen(direction, amount * time * 34)
    place(robot, x + moved.x, y + moved.y)
    const start = onScreen(push, -96)
    place(pusher, x + moved.x + start.x, y + moved.y + start.y, push)
  }
  const time = clock(1, show)
  const change = () => {
    tires.forEach((tire, i) => place(tire, CORNERS[i][0], CORNERS[i][1], wheels[i]))
    const { amount } = slide(push, wheels)
    say(
      words,
      wheels === CROSSED
        ? 'The robot stays. Whichever way it is pushed, some wheels would have to slide sideways, and their tires grip.'
        : amount === 0
          ? 'The robot stays, but only because this push is exactly sideways to every wheel.'
          : amount > 0.99
            ? 'The robot rolls away. All its wheels point along the push.'
            : 'The robot rolls away in the direction its wheels point.'
    )
    time.seek(0)
  }
  box.append(
    choice('Wheels', { straight: 'Wheels straight', crossed: 'Wheels in an X' }, 'straight', (value) => ((wheels = value === 'crossed' ? CROSSED : STRAIGHT), change())),
    html('div', 'visual-row', slider('Direction', { min: -180, max: 180, step: 15, value: push, unit: '\u00B0' }, (value) => ((push = value), change())), button('Push', () => (time.seek(0), time.play()))),
    words
  )
  change()
  return time.dispose
}
