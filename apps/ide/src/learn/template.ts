// A lesson's own files are source and a build file. A folder with nothing else is not a robot project: WPILib
// looks for .wpilib/wpilib_preferences.json and the build runs ./gradlew. These are the files Create a New
// Project writes around the source, which the site serves with the WPILib extension.
const TEMPLATE = ['resources/gradle/shared/', 'resources/gradle/java/']

/** The template files a project lacks, as [path in the project, path in the extension folder]. Later folders win. */
export function templateFiles(files: string[]): [string, string][] {
  const found = new Map<string, string>()
  for (const folder of TEMPLATE) for (const file of files) if (file.startsWith(folder)) found.set(file.slice(folder.length), file)
  return [...found]
}
