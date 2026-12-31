// Simple solids as triangles, a camera that turns around them, and which one a point on the screen hits. Meters, with
// x to the front, y to the left and z up, as WPILib counts them. No browser imports, so Node tests can load it.

export type Vector = readonly [x: number, y: number, z: number]
/** The corners of triangles, one after another: nine numbers for each. */
export type Triangles = number[]

export function box([cx, cy, cz]: Vector, [sx, sy, sz]: Vector): Triangles {
  const at = (i: number): Vector => [cx + ((i & 1) - 0.5) * sx, cy + (((i >> 1) & 1) - 0.5) * sy, cz + ((i >> 2) - 0.5) * sz]
  // Counterclockwise as seen from outside
  const sides = [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]]
  return sides.flatMap(([a, b, c, d]) => [a, b, c, a, c, d].flatMap((i) => at(i)))
}

export function cylinder([cx, cy, cz]: Vector, axis: 'x' | 'y' | 'z', radius: number, length: number, sides = 20): Triangles {
  const out: Triangles = []
  const at = (angle: number, end: number): Vector => {
    const u = Math.cos(angle) * radius
    const v = Math.sin(angle) * radius
    const along = (end * length) / 2
    return axis === 'x' ? [cx + along, cy + u, cz + v] : axis === 'y' ? [cx + v, cy + along, cz + u] : [cx + u, cy + v, cz + along]
  }
  const middle = (end: number): Vector => (axis === 'x' ? [cx + (end * length) / 2, cy, cz] : axis === 'y' ? [cx, cy + (end * length) / 2, cz] : [cx, cy, cz + (end * length) / 2])
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * 2 * Math.PI
    const b = ((i + 1) / sides) * 2 * Math.PI
    out.push(...at(a, -1), ...at(b, -1), ...at(b, 1), ...at(a, -1), ...at(b, 1), ...at(a, 1), ...middle(1), ...at(a, 1), ...at(b, 1), ...middle(-1), ...at(b, -1), ...at(a, -1))
  }
  return out
}

/** The direction each corner's triangle faces, as long as the triangles. */
export function normals(triangles: Triangles): number[] {
  const out: number[] = []
  for (let i = 0; i < triangles.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = triangles.slice(i, i + 9)
    const [ux, uy, uz, vx, vy, vz] = [bx - ax, by - ay, bz - az, cx - ax, cy - ay, cz - az]
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]
    const size = Math.hypot(...n) || 1
    for (let corner = 0; corner < 3; corner++) out.push(n[0] / size, n[1] / size, n[2] / size)
  }
  return out
}

export interface View {
  /** Degrees around the robot. At 0 the camera is in front of it, at 90 on its left. */
  turn: number
  /** Degrees above the floor. */
  tilt: number
  /** Width over height of the picture. */
  aspect: number
}

const TARGET: Vector = [0, 0, 0.27]
const DISTANCE = 2.4
const ZOOM = 4.1
const [NEAR, FAR] = [0.5, 6]

/** The view as a matrix for WebGL, column by column. */
export function camera({ turn, tilt, aspect }: View): number[] {
  const [t, p] = [(turn * Math.PI) / 180, (tilt * Math.PI) / 180]
  const right = [-Math.sin(t), Math.cos(t), 0]
  const back = [Math.cos(p) * Math.cos(t), Math.cos(p) * Math.sin(t), Math.sin(p)]
  const up = [-Math.sin(p) * Math.cos(t), -Math.sin(p) * Math.sin(t), Math.cos(p)]
  const dot = (v: number[]) => v[0] * TARGET[0] + v[1] * TARGET[1] + v[2] * TARGET[2]
  const depth = (FAR + NEAR) / (FAR - NEAR)
  const shift = (2 * FAR * NEAR) / (FAR - NEAR)
  // Rows of the picture's x, y, depth and size, for a point p: x = right.(p - target), and the same for the others
  const rows = [
    [...right, -dot(right)].map((v) => (v * ZOOM) / aspect),
    [...up, -dot(up)].map((v) => v * ZOOM),
    [...back.map((v) => -v * depth), (dot(back) + DISTANCE) * depth - shift],
    [...back.map((v) => -v), dot(back) + DISTANCE]
  ]
  return [0, 1, 2, 3].flatMap((column) => rows.map((row) => row[column]))
}

/** Where a point is in the picture: x and y from -1 to 1 with y up, and its depth. */
export function project(matrix: number[], [x, y, z]: Vector): Vector {
  const row = (i: number) => matrix[i] * x + matrix[4 + i] * y + matrix[8 + i] * z + matrix[12 + i]
  const w = row(3)
  return [row(0) / w, row(1) / w, row(2) / w]
}

/** Which solid is in front at a point of the picture, or -1. */
export function pick(matrix: number[], solids: Triangles[], x: number, y: number): number {
  let best = -1
  let nearest = Infinity
  solids.forEach((triangles, index) => {
    for (let i = 0; i < triangles.length; i += 9) {
      const [a, b, c] = [0, 3, 6].map((j) => project(matrix, [triangles[i + j], triangles[i + j + 1], triangles[i + j + 2]]))
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
      if (Math.abs(area) < 1e-12) continue
      const v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area
      const w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area
      if (v < 0 || w < 0 || v + w > 1) continue
      const depth = a[2] + v * (b[2] - a[2]) + w * (c[2] - a[2])
      if (depth < nearest) [nearest, best] = [depth, index]
    }
  })
  return best
}
