import { parseVisuals, type Visual, type VisualName } from '@frc-dev-wasm/learn'
import { commandTimeline } from './commandTimeline'
import { fieldRelative } from './fieldRelative'
import { proportional } from './proportional'
import { xStance } from './xStance'

export { STYLE as VISUAL_STYLE } from './kit'

// Draws the visuals of a lesson step. packages/learn/src/visuals.ts has their names and options, for the lesson checker.

/** Draws into an element and returns what stops the drawing. */
type Draw = (box: HTMLElement, visual: Visual) => () => void

const DRAWINGS: Record<VisualName, Draw> = {
  'field-relative': fieldRelative,
  'proportional-control': proportional,
  'x-stance': xStance,
  'command-timeline': commandTimeline
}

/** Draws every visual of a step's rendered Markdown. A block with a problem keeps only its description. */
export function drawVisuals(text: HTMLElement, source: string): () => void {
  const stops: Array<() => void> = []
  const visuals = parseVisuals(source)
  for (const figure of text.querySelectorAll<HTMLElement>('figure.lesson-visual')) {
    const parsed = visuals[Number(figure.dataset.visual)]
    if (!parsed || parsed.problems.length) continue
    const box = document.createElement('div')
    figure.prepend(box)
    stops.push(DRAWINGS[parsed.visual.name as VisualName](box, parsed.visual))
  }
  return () => {
    for (const stop of stops) stop()
  }
}
