import type { Visual } from '@frc-dev-wasm/learn'
import { FIELD, ORIGIN } from '../fieldfuel/core.ts'
import { COLORS, arrow, drawing, every, html, place, say, says, set, svg } from './kit'
import { NOT_RUNNING, readRobot } from './live.ts'
import { wrap } from './math.ts'
import type { World } from './world'

const [WIDTH, HEIGHT] = [240, 200]
const METER = 60
const CORNERS = [[-17, -17], [17, -17], [-17, 17], [17, 17]]

/** The robot of the running program from above. It stays in the middle, and the floor moves under it. */
export function liveRobot(box: HTMLElement, _visual: Visual, world: World): () => void {
  const [x, y] = [WIDTH / 2, HEIGHT / 2]
  const lines = svg('path', { fill: 'none', stroke: COLORS.line, 'stroke-opacity': 0.4 })
  const field = svg('rect', { width: FIELD.width * METER, height: FIELD.length * METER, fill: 'none', stroke: COLORS.line, 'stroke-width': 3 })
  const tires = CORNERS.map(() => svg('rect', { x: -4, y: -8, width: 8, height: 16, rx: 2, fill: COLORS.orange }))
  const speeds = CORNERS.map(() => svg('g'))
  const robot = svg('g', {}, svg('rect', { x: -25, y: -25, width: 50, height: 50, rx: 5, fill: COLORS.panel, stroke: 'currentColor', 'stroke-width': 2 }), svg('rect', { x: -25, y: -31, width: 50, height: 7, rx: 2, fill: 'currentColor' }), ...tires, ...speeds)
  const words = says()
  const numbers = html('p', 'visual-numbers')
  box.append(drawing(WIDTH, HEIGHT, svg('rect', { width: WIDTH, height: HEIGHT, fill: 'none', stroke: COLORS.line }), lines, field, robot), numbers, words)
  return every(100, () => {
    const running = world.running()
    const live = running ? readRobot(world.topics()) : undefined
    const at = live ?? { x: 2, y: 2, degrees: 0, wheels: [] }
    // Up is +x, away from the blue drivers, and left is +y
    const [right, down] = [at.y * METER, at.x * METER]
    let grid = ''
    for (let i = -2; i <= 2; i++) grid += `M ${(x + (right % METER) + i * METER).toFixed(1)} 0 V ${HEIGHT} M 0 ${(y + (down % METER) + i * METER).toFixed(1)} H ${WIDTH} `
    set(lines, { d: grid })
    // The walls are counted from the blue corner, the robot from the middle of the field
    set(field, { x: x + right + (ORIGIN.y - FIELD.width) * METER, y: y + down + (ORIGIN.x - FIELD.length) * METER })
    place(robot, x, y, at.degrees)
    CORNERS.forEach(([cx, cy], i) => {
      const { speed, degrees } = at.wheels[i] ?? { speed: 0, degrees: 0 }
      place(tires[i], cx, cy, degrees)
      const length = 14 + Math.min(4, Math.abs(speed)) * 8
      speeds[i].replaceChildren(...(Math.abs(speed) > 0.05 ? [arrow(COLORS.blue, length)] : []))
      place(speeds[i], cx, cy, speed < 0 ? degrees + 180 : degrees)
    })
    const fastest = Math.max(0, ...at.wheels.map((wheel) => Math.abs(wheel.speed)))
    say(numbers, live ? `x ${live.x.toFixed(2)} m, y ${live.y.toFixed(2)} m, heading ${wrap(live.degrees).toFixed(0)}\u00B0\nFastest wheel: ${fastest.toFixed(1)} m/s`.replace(/-0\u00B0/, '0\u00B0') : 'x, y and heading: no value\nFastest wheel: no value')
    say(words, !running ? NOT_RUNNING : live ? 'Up is away from the blue drivers. The arrows show where each wheel drives, and how fast.' : 'The running program does not log where the robot is.')
  })
}
