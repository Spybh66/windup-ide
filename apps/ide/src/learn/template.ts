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

/** Where the template keeps the main class every Java project of the season starts from, and where a project has it. */
export const MAIN_SOURCE = 'resources/java/src/Main.java'
export const MAIN_FILE = 'src/main/java/first/Main.java'
export const GRADLE_VERSION = 'resources/gradle/version.txt'

/** The template's build file with its two blanks filled in, as Create a New Project fills them. */
export function fillBuildGradle(text: string, gradleVersion: string): string {
  return text.replaceAll('###ROBOTCLASSREPLACE###', 'first.Main').replaceAll('###GRADLERIOREPLACE###', gradleVersion.trim())
}

/** The template's main class, moved to the package a project keeps it in and pointed at the project's Robot. */
export function fillMain(text: string): string {
  return text.replace('package org.wpilib;', 'package first;').replace(/org\.wpilib\.templates\.\w+\.Robot::new/, 'first.robot.Robot::new')
}
