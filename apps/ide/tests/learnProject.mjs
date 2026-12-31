// The files a lesson adds around its source to make a robot project
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { templateFiles } from '../src/learn/template.ts'

test('takes the shared and the Java template files, at their place in the project', () => {
  const found = templateFiles(['package.json', 'resources/gradle/shared/gradlew', 'resources/gradle/java/.wpilib/wpilib_preferences.json', 'resources/gradle/cpp/build.gradle'])
  assert.deepEqual(found, [
    ['gradlew', 'resources/gradle/shared/gradlew'],
    ['.wpilib/wpilib_preferences.json', 'resources/gradle/java/.wpilib/wpilib_preferences.json']
  ])
})

test('the Java folder wins over the shared one for the same file', () => {
  const found = templateFiles(['resources/gradle/java/settings.gradle', 'resources/gradle/shared/settings.gradle'])
  assert.deepEqual(found, [['settings.gradle', 'resources/gradle/java/settings.gradle']])
})
