// Reads the WPILib geometry structs a check can name a field of. A struct is packed little endian, in the order of
// its schema, and NetworkTables gives it the type `struct:<name>`.

type Fields = Record<string, number>
const rotation = (radians: number): Fields => ({ radians, degrees: (radians * 180) / Math.PI })

const STRUCTS: Record<string, { doubles: number; fields(d: number[]): Fields }> = {
  Pose2d: { doubles: 3, fields: ([x, y, radians]) => ({ x, y, ...rotation(radians) }) },
  Translation2d: { doubles: 2, fields: ([x, y]) => ({ x, y }) },
  Rotation2d: { doubles: 1, fields: ([radians]) => rotation(radians) },
  ChassisVelocities: { doubles: 3, fields: ([vx, vy, omega]) => ({ vx, vy, omega }) }
}

/** Every field a check can name, over all the structs. */
export const STRUCT_FIELDS: string[] = [...new Set(Object.values(STRUCTS).flatMap((s) => Object.keys(s.fields(new Array<number>(s.doubles).fill(0)))))]

/** The fields of a struct value by name, or undefined for a type that is not known or bytes of the wrong length. */
export function decodeStruct(type: string, bytes: Uint8Array): Fields | undefined {
  const name = type.startsWith('struct:') ? type.slice('struct:'.length) : ''
  if (!Object.hasOwn(STRUCTS, name) || bytes.byteLength !== STRUCTS[name].doubles * 8) return undefined
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  return STRUCTS[name].fields(Array.from({ length: STRUCTS[name].doubles }, (_, i) => view.getFloat64(i * 8, true)))
}
