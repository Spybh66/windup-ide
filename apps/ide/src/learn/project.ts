import type * as vscode from 'vscode'
import { DEFAULT_YEAR, gradleRioYear } from '@frc-dev-wasm/runtime'
import { GRADLE_VERSION, MAIN_FILE, MAIN_SOURCE, fillBuildGradle, fillMain, templateFiles } from './template.ts'

// The template has no team number, and Simulate asks for one before it starts. Lessons are for this team.
const TEAM_NUMBER = 3467
const PREFERENCES = '.wpilib/wpilib_preferences.json'

/** Gives a project without a team number this team's, so Simulate does not stop to ask. */
async function setTeamNumber(api: typeof vscode, folder: vscode.Uri): Promise<void> {
  const uri = api.Uri.joinPath(folder, PREFERENCES)
  try {
    const preferences = JSON.parse(new TextDecoder().decode(await api.workspace.fs.readFile(uri))) as { teamNumber?: number }
    if (typeof preferences.teamNumber === 'number' && preferences.teamNumber >= 0) return
    await api.workspace.fs.writeFile(uri, new TextEncoder().encode(`${JSON.stringify({ ...preferences, teamNumber: TEAM_NUMBER }, null, 4)}\n`))
  } catch {
    // No preferences to change
  }
}

// The file list of the season's extension, once a page load
const lists = new Map<string, Promise<string[]>>()
function listFiles(base: URL): Promise<string[]> {
  let list = lists.get(base.href)
  if (!list) {
    list = fetch(new URL('files.json', base)).then((r) => (r.ok ? (r.json() as Promise<string[]>) : Promise.reject(new Error(`files.json: ${r.status}`))))
    list.catch(() => lists.delete(base.href))
    lists.set(base.href, list)
  }
  return list
}

/**
 * Makes the folder a Java robot project when it is not one, leaving every file it has. `buildGradle` is the
 * lesson's build file, which names the season. Returns false when the site could not give the files.
 */
export async function ensureRobotProject(api: typeof vscode, folder: vscode.Uri, buildGradle: string | undefined, own: string[] = []): Promise<boolean> {
  const has = (file: string) =>
    api.workspace.fs.stat(api.Uri.joinPath(folder, file)).then(
      () => true,
      () => false
    )
  const year = (buildGradle && gradleRioYear(buildGradle)) || DEFAULT_YEAR
  const base = new URL(`${import.meta.env.BASE_URL}runtime/${year}/vscode-wpilib/`, window.location.href)
  // A file the site does not have (a host may leave out .gitignore) is undefined. Any other failure stops the work,
  // so a project is not left looking complete with a file missing.
  const get = async (from: string): Promise<Uint8Array | undefined> => {
    const response = await fetch(new URL(from, base))
    if (response.status === 404) return undefined
    if (!response.ok) throw new Error(`${from}: ${response.status}`)
    return new Uint8Array(await response.arrayBuffer())
  }
  const write = async (file: string, bytes: Uint8Array) => {
    const uri = api.Uri.joinPath(folder, file)
    await api.workspace.fs.createDirectory(api.Uri.joinPath(uri, '..'))
    await api.workspace.fs.writeFile(uri, bytes)
  }
  const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes)
  try {
    // Every start looks again, so a file that failed to arrive once is added the next time
    const missing: [string, string][] = []
    for (const [file, from] of templateFiles(await listFiles(base))) if (!own.includes(file) && !(await has(file))) missing.push([file, from])
    for (const [file, from] of missing) {
      const bytes = await get(from)
      if (!bytes) continue
      if (file !== 'build.gradle') {
        await write(file, bytes)
        continue
      }
      // The template's build file names no main class and no GradleRIO version, and its main class is kept apart
      const version = await get(GRADLE_VERSION)
      if (!version) throw new Error(GRADLE_VERSION)
      await write(file, new TextEncoder().encode(fillBuildGradle(text(bytes), text(version))))
      const main = own.includes(MAIN_FILE) || (await has(MAIN_FILE)) ? undefined : await get(MAIN_SOURCE)
      if (main) await write(MAIN_FILE, new TextEncoder().encode(fillMain(text(main))))
    }
    await setTeamNumber(api, folder)
    return (await has(PREFERENCES)) && (await has('gradlew'))
  } catch {
    return false
  }
}
