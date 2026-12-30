import { COLORS, drawing, svg } from './kit'
import { FLOOR, ROLLERS, SIZE } from './kitbotSide.ts'

/** Draws the mechanism from its side. `turn` sets how far each motor's rollers have turned, in turns. */
export function sideView(...extra: Node[]): { element: SVGSVGElement; turn(launcher: number, feeder: number): void } {
  const rollers = Object.values(ROLLERS).map((roller) => {
    const color = roller.motor === 'launcher' ? COLORS.orange : COLORS.blue
    const element = svg(
      'g',
      {},
      svg('circle', { r: roller.radius, fill: COLORS.panel, stroke: color, 'stroke-width': 3 }),
      // Spokes, one of them marked, so its turning can be seen
      svg('path', { d: `M ${-roller.radius} 0 H ${roller.radius} M 0 0 V ${roller.radius}`, stroke: color, 'stroke-width': 2 }),
      svg('circle', { cy: -roller.radius + 5, r: 3, fill: color })
    )
    return { ...roller, element }
  })
  const name = (x: number, y: number, text: string, anchor = 'start') => svg('text', { x, y, 'text-anchor': anchor }, text)
  const element = drawing(
    SIZE.width,
    SIZE.height,
    svg('line', { x1: 0, y1: FLOOR, x2: SIZE.width, y2: FLOOR, stroke: COLORS.line }),
    // The hopper, open at the top, and the frame on its wheels
    svg('path', { d: 'M 34 28 V 80 L 58 96 H 138', fill: 'none', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
    svg('rect', { x: 30, y: 118, width: 140, height: 12, rx: 2, fill: COLORS.panel, stroke: 'currentColor', 'stroke-width': 2 }),
    ...[52, 148].map((cx) => svg('circle', { cx, cy: FLOOR - 13, r: 13, fill: COLORS.panel, stroke: 'currentColor', 'stroke-width': 2 })),
    ...extra,
    ...rollers.map((roller) => roller.element),
    name(44, 24, 'Hopper'),
    name(236, 95, 'Launcher', 'end'),
    name(ROLLERS.intake.x, FLOOR + 14, 'Intake', 'middle'),
    name(140, 111, 'Feeder', 'end')
  )
  return {
    element,
    turn(launcher, feeder) {
      for (const roller of rollers) roller.element.setAttribute('transform', `translate(${roller.x} ${roller.y}) rotate(${((roller.motor === 'launcher' ? launcher : feeder) * 360).toFixed(1)})`)
    }
  }
}
