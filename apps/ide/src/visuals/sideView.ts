import { COLORS, drawing, set, svg } from './kit'
import { FLOOR, HOPPER, ROLLERS, SIZE } from './kitbotSide.ts'

/** Draws the mechanism from its side. `turn` sets how far each motor's rollers have turned, in turns. */
export function sideView(...extra: Node[]): { element: SVGSVGElement; turn(launcher: number, feeder: number): void; mark(part: string | undefined): void } {
  const rollers = Object.entries(ROLLERS).map(([key, roller]) => {
    const part = key === 'upperIntake' ? 'intake' : key
    const color = roller.motor === 'launcher' ? COLORS.orange : COLORS.blue
    const ring = svg('circle', { r: roller.radius + 4, fill: 'none', stroke: COLORS.red, 'stroke-width': 4, visibility: 'hidden' })
    const element = svg(
      'g',
      {},
      ring,
      svg('circle', { r: roller.radius, fill: COLORS.panel, stroke: color, 'stroke-width': 3 }),
      // Spokes, one of them marked, so its turning can be seen
      svg('path', { d: `M ${-roller.radius} 0 H ${roller.radius} M 0 0 V ${roller.radius}`, stroke: color, 'stroke-width': 2 }),
      svg('circle', { cy: -roller.radius + 5, r: 3, fill: color })
    )
    return { ...roller, part, ring, element }
  })
  const name = (x: number, y: number, text: string, anchor = 'start') => svg('text', { x, y, 'text-anchor': anchor }, text)
  const [back, front] = HOPPER
  const element = drawing(
    SIZE.width,
    SIZE.height,
    svg('line', { x1: 0, y1: FLOOR, x2: SIZE.width, y2: FLOOR, stroke: COLORS.line }),
    // The wheels and the frame, behind the mechanism
    svg(
      'g',
      { opacity: 0.35, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 },
      ...[22, 178].map((cx) => svg('circle', { cx, cy: FLOOR - 14, r: 14 })),
      svg('rect', { x: 2, y: 109, width: 196, height: 14, rx: 2 })
    ),
    // The hopper, open at the top, the ramp below the intake, and the hood that guides launched fuel
    svg('path', { d: `M ${back.x} 13 V ${back.y} L ${front.x} ${front.y} L 156 140 M 181 7 V 32 L 176 58`, fill: 'none', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
    ...extra,
    ...rollers.map((roller) => roller.element),
    name(20, 48, 'Hopper'),
    name(116, 34, 'Launcher', 'end'),
    name(112, 62, 'Feeder', 'end'),
    name(196, 98, 'Intake'),
    name(188, 34, 'Hood')
  )
  return {
    element,
    mark(part) {
      for (const roller of rollers) set(roller.ring, { visibility: roller.part === part ? 'visible' : 'hidden' })
    },
    turn(launcher, feeder) {
      for (const roller of rollers) roller.element.setAttribute('transform', `translate(${roller.x} ${roller.y}) rotate(${((roller.motor === 'launcher' ? launcher : feeder) * roller.turns * 360).toFixed(1)})`)
    }
  }
}
