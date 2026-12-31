// Finds a part of the robot in the project's code. No browser imports, so Node tests can load it.
import { locate, portText, readRobotMap, type Location } from '../robotmap/map.ts'
import type { Project } from '../robotmap/project.ts'
import type { ModelPart } from './kitbotModel.ts'

export interface PartCode {
  /** Its port, or what the code has in place of one. */
  says: string
  at?: Location
  /** The file and line of `at`. */
  line?: string
}

/** The first place that fits: the device, then the constant with its port, then its mechanism. */
export function partCode(code: ModelPart['code'], project: Project): PartCode {
  if (!code) return { says: 'No code names this part.' }
  const where = (at: Location) => {
    const file = project.files.find((f) => f.path === at.path)
    const line = file ? file.text.slice(0, at.start).split('\n').length : 1
    return { at, line: `${at.path.split('/').pop()}, line ${line}` }
  }
  const map = readRobotMap(project)
  const device = code.device && map.devices.find((d) => code.device!.test(`${d.owner} ${d.name}`))
  if (device) return { says: `${device.type}, ${portText(device)}.`, ...where(device.at) }
  for (const { fields, file } of code.constant ? project.allClasses() : []) {
    const field = fields.find((f) => code.constant!.test(f.name) && /^(int|Integer)$/.test(f.type) && f.modifiers.includes('static') && f.init)
    const number = field && file.tokens[field.init![0]]
    if (field && number?.kind === 'num') return { says: `Port ${number.text}. No motor is made with it yet.`, ...where(locate(file, [field.at, field.init![1]])) }
  }
  const mechanism = map.mechanisms.find((m) => m.name === code.mechanism)
  if (mechanism) return { says: code.device ? `Part of ${mechanism.name}. Its port is not in the code yet.` : `Part of ${mechanism.name}.`, ...where(mechanism.at) }
  return { says: 'The code of the open project does not have this part yet.' }
}
