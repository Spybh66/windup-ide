import type * as vscode from 'vscode'
import { DEFAULT_YEAR, gradleRioYear } from '@frc-dev-wasm/runtime'
import { templateFiles } from './template.ts'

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
  if ((await has(PREFERENCES)) && (await has('gradlew'))) return setTeamNumber(api, folder).then(() => true)
  const year = (buildGradle && gradleRioYear(buildGradle)) || DEFAULT_YEAR
  const base = new URL(`${import.meta.env.BASE_URL}runtime/${year}/vscode-wpilib/`, window.location.href)
  try {
    const list = await fetch(new URL('files.json', base)).then((r) => (r.ok ? (r.json() as Promise<string[]>) : Promise.reject(new Error(String(r.status)))))
    for (const [file, from] of templateFiles(list)) {
      // `own` are the files the lesson writes itself
      if (own.includes(file) || (await has(file))) continue
      const response = await fetch(new URL(from, base))
      // A host may leave a file out, such as .gitignore. Only the two the build looks for are required.
      if (!response.ok) continue
      const uri = api.Uri.joinPath(folder, file)
      await api.workspace.fs.createDirectory(api.Uri.joinPath(uri, '..'))
      await api.workspace.fs.writeFile(uri, new Uint8Array(await response.arrayBuffer()))
    }
    await setTeamNumber(api, folder)
    return (await has(PREFERENCES)) && (await has('gradlew'))
  } catch {
    return false
  }
}
