import type { Visual } from '@frc-dev-wasm/learn'
import { COLORS, button, choice, clock, html, reducedMotion, say, says, set, svg } from './kit'
import { FLOWS, FLOW_SECONDS, FUEL_RADIUS, fuelAt } from './kitbotSide.ts'
import type { Drawing } from './index'
import { sideView } from './sideView'

type Name = keyof typeof FLOWS
const TURNS_PER_SECOND = 0.8

const SAYS: Record<Name, string> = {
  intake: 'Intake: the intake rollers pull fuel in off the floor and up the ramp, and the feeder turns backward to carry it on into the hopper.',
  launch: 'Launch: at first the feeder turns backward and holds the fuel, while the launcher gets up to speed. Then the feeder turns forward and pushes fuel up into the launcher.',
  eject: 'Eject: both motors turn the opposite way from intake, so fuel goes out the way it came in.'
}

/** Fuel on its way through the robot, again and again. */
export function fuelPath(box: HTMLElement, { words: options }: Visual): Drawing {
  let name = (options.show ?? 'intake') as Name
  const trail = svg('path', { fill: 'none', stroke: COLORS.line, 'stroke-dasharray': '2 5', 'stroke-width': 1.5 })
  const fuel = fuelAt(FLOWS.intake, 0).map(() => svg('circle', { r: FUEL_RADIUS, fill: 'var(--vscode-charts-yellow)', stroke: 'currentColor' }))
  const view = sideView(trail, ...fuel)
  const words = says()
  const turned = { launcher: 0, feeder: 0 }
  let last = 0
  const show = (time: number) => {
    const flow = FLOWS[name]
    fuelAt(flow, time).forEach(({ x, y }, i) => set(fuel[i], { cx: x.toFixed(1), cy: y.toFixed(1) }))
    const turns = Math.max(0, time - last) * TURNS_PER_SECOND
    last = time
    turned.launcher += flow.launcher * turns
    turned.feeder += flow.feeder(time) * turns
    view.turn(turned.launcher, turned.feeder)
  }
  const time = clock(FLOW_SECONDS, show, () => (play.textContent = time.playing() ? 'Pause' : 'Play'), true)
  const play = button('Play', () => (time.playing() ? time.pause() : time.play()))
  const change = (to: Name) => {
    const playing = time.playing()
    name = to
    trail.setAttribute('d', FLOWS[to].path.map(({ x, y }, i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' '))
    say(words, SAYS[to])
    time.seek(0)
    if (playing) time.play()
  }
  box.append(view.element, choice('What the robot does', { intake: 'Intake', launch: 'Launch', eject: 'Eject' }, name, change), html('div', 'visual-row', play), words)
  change(name)
  if (!reducedMotion()) time.play()
  return { dispose: time.dispose, mark: view.mark }
}
