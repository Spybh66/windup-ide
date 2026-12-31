import type { Visual } from '@frc-dev-wasm/learn'
import { fuelFlow } from '../fieldfuel/core.ts'
import { every, html, reducedMotion, say, says } from './kit'
import { NOT_RUNNING, drawnTurns, readRollers } from './live.ts'
import type { Drawing } from './index'
import { sideView } from './sideView'
import type { World } from './world'

const FLOWS = {
  // A launch starts like this too, while the launcher spins up
  intake: 'The feeder turns backward: fuel from the floor goes up into the hopper, and fuel in the hopper stays there.',
  launch: 'Launching: the feeder turns forward and pushes fuel into the launcher.',
  eject: 'Ejecting: the launcher motor turns backward and pushes fuel out the way it came in.'
}

/** The fuel mechanism of the program that runs in the simulator. */
export function liveRollers(box: HTMLElement, _visual: Visual, world: World): Drawing {
  const view = sideView()
  const words = says()
  const numbers = html('p', 'visual-numbers')
  box.append(view.element, numbers, words)
  const turned = { launcher: 0, feeder: 0 }
  const row = (name: string, volts: number, speed: number) => `${name}: ${volts.toFixed(1)} V, ${speed.toFixed(0)} turns/s`.replace(/-(0\.0|0) /g, '$1 ')
  const dispose = every(50, (seconds) => {
    const running = world.running()
    const live = running ? readRollers(world.topics()) : undefined
    if (live && !reducedMotion()) {
      turned.launcher = (turned.launcher + drawnTurns(live.launcherRotationsPerSecond) * seconds) % 1
      turned.feeder = (turned.feeder + drawnTurns(live.feederRotationsPerSecond) * seconds) % 1
    }
    view.turn(turned.launcher, turned.feeder)
    say(numbers, live ? `${row('Launcher', live.launcherVolts, live.launcherRotationsPerSecond)}\n${row('Feeder', live.feederVolts, live.feederRotationsPerSecond)}` : 'Launcher: no value\nFeeder: no value')
    const flow = live && fuelFlow(live)
    const still = live && Math.abs(live.launcherVolts) < 0.1 && Math.abs(live.feederVolts) < 0.1
    say(words, !running ? NOT_RUNNING : !live ? 'The running program does not log the rollers of a fuel mechanism.' : flow ? FLOWS[flow] : still ? 'Both motors get no voltage.' : 'Only one of the two moves fuel now, so none goes through.')
  })
  return { dispose, mark: view.mark }
}
