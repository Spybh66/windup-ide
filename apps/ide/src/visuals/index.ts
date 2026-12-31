import { VISUAL_PARTS, parseVisuals, type Visual, type VisualName } from '@frc-dev-wasm/learn'
import { commandTimeline } from './commandTimeline'
import { fieldRelative } from './fieldRelative'
import { fuelPath } from './fuelPath'
import { liveRobot } from './liveRobot'
import { liveRollers } from './liveRollers'
import { proportional } from './proportional'
import { robot3d } from './robot3d'
import { video } from './video'
import type { World } from './world'
import { xStance } from './xStance'

export { STYLE as VISUAL_STYLE } from './kit'

// Draws the visuals of a lesson step. packages/learn/src/visuals.ts has their names and options, for the lesson checker.

/** A drawing on screen. One with parts can mark them for the words that point at them. */
export interface Drawing {
  dispose(): void
  /** Marks a part while something points at it, or none. */
  mark?(part: string | undefined): void
  /** Turns to a part for good, where the drawing can. */
  choose?(part: string): void
}

/** Draws into an element. A drawing without parts returns only what stops it. */
type Draw = (box: HTMLElement, visual: Visual, world: World) => Drawing | (() => void)

const DRAWINGS: Record<VisualName, Draw> = {
  'field-relative': fieldRelative,
  'proportional-control': proportional,
  'x-stance': xStance,
  'command-timeline': commandTimeline,
  'live-robot': liveRobot,
  'live-rollers': liveRollers,
  'robot-3d': robot3d,
  'fuel-path': fuelPath,
  video
}

/** All drawings of a step. */
export interface Drawings {
  dispose(): void
  mark(part: string | undefined): void
  choose(part: string): void
}

/** Draws every visual of a step's rendered Markdown. A block with a problem keeps only its description. */
export function drawVisuals(text: HTMLElement, source: string, world: World): Drawings {
  const drawn: { figure: HTMLElement; parts: readonly string[]; drawing: Drawing }[] = []
  const visuals = parseVisuals(source)
  for (const figure of text.querySelectorAll<HTMLElement>('figure.lesson-visual')) {
    const parsed = visuals[Number(figure.dataset.visual)]
    if (!parsed || parsed.problems.length) continue
    const box = document.createElement('div')
    figure.prepend(box)
    const name = parsed.visual.name as VisualName
    const drawing = DRAWINGS[name](box, parsed.visual, world)
    drawn.push({ figure, parts: VISUAL_PARTS[name] ?? [], drawing: typeof drawing === 'function' ? { dispose: drawing } : drawing })
  }
  return {
    dispose() {
      for (const { drawing } of drawn) drawing.dispose()
    },
    mark(part) {
      for (const { parts, drawing } of drawn) drawing.mark?.(part && parts.includes(part) ? part : undefined)
    },
    choose(part) {
      const having = drawn.filter(({ parts }) => parts.includes(part))
      for (const { drawing } of having) drawing.choose?.(part)
      having[0]?.figure.scrollIntoView({ block: 'nearest' })
    }
  }
}
