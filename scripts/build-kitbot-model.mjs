// Makes the small KitBot model of the lesson visuals from the one that comes with AdvantageScope.
//   node scripts/build-kitbot-model.mjs [model.glb]
// The original has 3.6 million triangles, most of them in screws. This keeps the parts the lessons talk about, joins
// corners that are close together, and writes apps/ide/src/visuals/kitbot.bin. kitbotModel.ts reads it.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = path.join(ROOT, 'apps/ide/public/runtime/tools/advantagescope/assets/Robot_2026FRCKitBotV2/model.glb')
const OUT = path.join(ROOT, 'apps/ide/src/visuals/kitbot.bin')
/** Units for each meter in the file, whose corners are 16 bit numbers. */
const UNITS = 10000

// Where the rollers' shafts are, in meters in front of the robot's middle and above the floor
const SHAFTS = { launcher: [0.13, 0.43], feeder: [0.1, 0.31], intake: [0.29, 0.16], transition: [0.25, 0.23] }
const near = ([x, , z], shaft) => Math.hypot(x - SHAFTS[shaft][0], z - SHAFTS[shaft][1]) < 0.02

/** The first rule that fits a mesh's name and middle says which part it belongs to. `cell` is how close corners are joined. */
const RULES = [
  [/Roller Shaft|^REV-21-2029|^Flap|^Core|KB-26011|KB-26018|Stealth Wheel|KB-26012/, (at) => (near(at, 'launcher') ? 'launcher' : near(at, 'feeder') ? 'feeder' : near(at, 'intake') || near(at, 'transition') ? 'intake' : undefined), 0.007],
  [/^WCP-1439/, () => 'feeder-motor', 0.006],
  [/^CIM Motor$/, ([, y, z]) => (z < 0.3 ? undefined : y > 0 ? 'launcher-motor' : 'feeder-motor'), 0.006],
  [/10t Steel Spur/, () => 'feeder-motor', 0.004],
  [/HTD Belt|GearPulley|Transition Pulley/, () => 'launcher-motor', 0.006],
  [/KB-2600[456]|KB-26014/, () => 'hopper', 0.006],
  [/KB-2600[1378]|KB-26013|KB-26015|KB-26019|Simplified PDH|^id402|Main Breaker|Robot Battery|Robot Radio|Signal Light/, () => 'frame', 0.006]
]

const file = fs.readFileSync(process.argv[2] ?? SOURCE)
const jsonLength = file.readUInt32LE(12)
const gltf = JSON.parse(file.subarray(20, 20 + jsonLength))
const bytes = file.subarray(20 + jsonLength + 8)

function numbers(index) {
  const { bufferView, byteOffset = 0, componentType, count, type } = gltf.accessors[index]
  const view = gltf.bufferViews[bufferView]
  const [size, read] = { 5121: [1, 'readUInt8'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5126: [4, 'readFloatLE'] }[componentType]
  const width = { SCALAR: 1, VEC3: 3 }[type]
  const start = (view.byteOffset ?? 0) + byteOffset
  const stride = view.byteStride ?? size * width
  return Array.from({ length: count * width }, (_, i) => bytes[read](start + Math.floor(i / width) * stride + (i % width) * size))
}

function multiply(a, b) {
  return Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((sum, k) => sum + a[k * 4 + (i % 4)] * b[(i >> 2) * 4 + k], 0))
}

function matrixOf({ matrix, rotation: [x, y, z, w] = [0, 0, 0, 1], scale: [a, b, c] = [1, 1, 1], translation = [0, 0, 0] }) {
  if (matrix) return matrix
  return [
    ...[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)].map((v) => v * a), 0,
    ...[2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)].map((v) => v * b), 0,
    ...[2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)].map((v) => v * c), 0,
    ...translation, 1
  ]
}

/** A corner in the robot's coordinates, with the turns and the offset of the model's config.json. */
const place = (m, [x, y, z]) => {
  const [a, b, c] = [0, 1, 2].map((r) => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r])
  return [c - 0.3, a, b + 0.05]
}

const parts = {}

function add(mesh, matrix) {
  const rule = RULES.find(([name]) => name.test(mesh.name ?? ''))
  if (!rule) return
  const solids = mesh.primitives.map(({ attributes, indices }) => {
    const flat = numbers(attributes.POSITION)
    const corners = Array.from({ length: flat.length / 3 }, (_, i) => place(matrix, flat.slice(i * 3, i * 3 + 3)))
    return { corners, order: indices === undefined ? corners.map((_, i) => i) : numbers(indices) }
  })
  const all = solids.flatMap((solid) => solid.corners)
  const middle = [0, 1, 2].map((axis) => {
    const [low, high] = all.reduce(([l, h], corner) => [Math.min(l, corner[axis]), Math.max(h, corner[axis])], [Infinity, -Infinity])
    return (low + high) / 2
  })
  const part = rule[1](middle)
  if (!part) return
  const into = (parts[part] ??= { corners: [], triangles: [] })
  // Corners in the same small cube become one, at their average place
  const cells = new Map()
  const cellOf = (corner) => {
    const key = corner.map((v) => Math.round(v / rule[2])).join()
    if (!cells.has(key)) cells.set(key, { sum: [0, 0, 0], count: 0, index: -1 })
    const cell = cells.get(key)
    corner.forEach((v, axis) => (cell.sum[axis] += v))
    cell.count++
    return cell
  }
  const seen = new Set()
  for (const { corners, order } of solids) {
    const joined = corners.map(cellOf)
    for (let i = 0; i < order.length; i += 3) {
      const triangle = [0, 1, 2].map((j) => joined[order[i + j]])
      if (new Set(triangle).size < 3) continue
      for (const cell of triangle) if (cell.index < 0) cell.index = into.corners.push(cell) - 1
      const key = triangle.map((cell) => cell.index).sort((a, b) => a - b).join()
      if (seen.has(key)) continue
      seen.add(key)
      into.triangles.push(triangle.map((cell) => cell.index))
    }
  }
}

function walk(index, matrix) {
  const node = gltf.nodes[index]
  const here = multiply(matrix, matrixOf(node))
  if (node.mesh !== undefined) add(gltf.meshes[node.mesh], here)
  for (const child of node.children ?? []) walk(child, here)
}
for (const root of gltf.scenes[gltf.scene ?? 0].nodes) walk(root, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])

// A line of JSON, padded to an even length, then for each part its corners and its triangles as 16 bit numbers
const names = Object.keys(parts).sort()
let header = JSON.stringify({ units: UNITS, parts: names.map((name) => ({ name, corners: parts[name].corners.length, triangles: parts[name].triangles.length })) })
header += ' '.repeat((header.length + 1) % 2) + '\n'
const values = names.flatMap((name) => {
  const { corners, triangles } = parts[name]
  if (corners.length > 65535) throw new Error(`${name} has too many corners`)
  return [...corners.flatMap(({ sum, count }) => sum.map((v) => Math.round((v / count) * UNITS) & 0xffff)), ...triangles.flat()]
})
const body = Buffer.alloc(values.length * 2)
values.forEach((value, i) => body.writeUInt16LE(value, i * 2))
fs.writeFileSync(OUT, Buffer.concat([Buffer.from(header), body]))
for (const name of names) console.log(`${name}: ${parts[name].triangles.length} triangles`)
console.log(`${path.relative(ROOT, OUT)}: ${Math.round((header.length + body.length) / 1024)} KB, ${names.reduce((sum, name) => sum + parts[name].triangles.length, 0)} triangles`)
