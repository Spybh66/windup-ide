import type { Visual } from '@frc-dev-wasm/learn'
import { COLORS, arrow, choice, drawing, html, place, say, says, slider, svg } from './kit'
import { asRobotSpeeds, driveDirection, onScreen } from './math'

const NAMES: Record<string, string> = { 0: 'away from the driver', 45: 'away and to the left', 90: 'to the left', 135: 'back and to the left', 180: 'back toward the driver', '-45': 'away and to the right', '-90': 'to the right', '-135': 'back and to the right' }
const STICKS = { 0: 'Forward', 90: 'Left', 180: 'Back', '-90': 'Right' }
const nearest = (degrees: number) => {
  const eighth = Math.round(degrees / 45) * 45
  return NAMES[eighth === -180 ? 180 : eighth]
}

/** One stick direction on a turned robot, driven robot-relative and field-relative side by side. */
export function fieldRelative(box: HTMLElement, { numbers }: Visual): () => void {
  let heading = numbers.heading ?? 90
  let stick = 0
  const [x, y] = [120, 92]
  const robot = svg(
    'g',
    {},
    svg('rect', { x: -24, y: -24, width: 48, height: 48, rx: 5, fill: COLORS.panel, stroke: 'currentColor', 'stroke-width': 2 }),
    // The front has a bumper, so it can be told from the back
    svg('rect', { x: -24, y: -30, width: 48, height: 7, rx: 2, fill: 'currentColor' })
  )
  const byRobot = arrow(COLORS.orange, 76, true)
  const byField = arrow(COLORS.blue, 76)
  box.append(
    drawing(
      240,
      216,
      svg('rect', { x: 2, y: 2, width: 236, height: 182, rx: 4, fill: 'none', stroke: COLORS.line }),
      robot,
      byField,
      byRobot,
      svg('circle', { cx: 100, cy: 198, r: 6, fill: 'currentColor' }),
      svg('text', { x: 111, y: 203 }, 'Driver'),
      svg('text', { x: 10, y: 178 }, 'Field')
    )
  )
  const words = says()
  const draw = () => {
    place(robot, x, y, heading)
    const robotWay = driveDirection(false, heading, stick)
    const fieldWay = driveDirection(true, heading, stick)
    // The arrows start at the robot's edge, and apart when they point the same way
    for (const [element, way, side] of [[byRobot, robotWay, 5], [byField, fieldWay, -5]] as const) {
      const start = onScreen(way, 8)
      const aside = onScreen(way + 90, side)
      place(element, x + start.x + aside.x, y + start.y + aside.y, way)
    }
    const { forward, left } = asRobotSpeeds(fieldWay, heading)
    say(words, `Robot-relative drives ${nearest(robotWay)}. Field-relative drives ${nearest(fieldWay)}: the code tells the robot forward ${(forward + 0).toFixed(2)}, left ${(left + 0).toFixed(2)}.`.replace(/-0\.00/g, '0.00'))
  }
  const key = (color: string, text: string) => html('span', '', Object.assign(html('span', '', '\u25A0 '), { style: `color: ${color}` }), text)
  box.append(
    html('div', 'visual-row', key(COLORS.orange, 'Robot-relative'), key(COLORS.blue, 'Field-relative')),
    html('div', 'visual-row', slider('Turn the robot', { min: -180, max: 180, step: 15, value: heading, unit: '\u00B0' }, (value) => ((heading = value), draw()))),
    choice('Push the stick', STICKS as Record<string, string>, '0', (value) => ((stick = Number(value)), draw())),
    words
  )
  draw()
  return () => undefined
}
