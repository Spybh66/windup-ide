// The files a lesson adds around its source to make a robot project
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fillBuildGradle, fillMain, templateFiles } from '../src/learn/template.ts'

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

test('the build file gets its main class and GradleRIO version', () => {
  const filled = fillBuildGradle('id "org.wpilib.GradleRIO" version "###GRADLERIOREPLACE###"\ndef ROBOT_MAIN_CLASS = "###ROBOTCLASSREPLACE###"\n', '2027.1-1.0-beta\n')
  assert.equal(filled, 'id "org.wpilib.GradleRIO" version "2027.1-1.0-beta"\ndef ROBOT_MAIN_CLASS = "first.Main"\n')
})

test('the main class moves to the project package and starts the project Robot', () => {
  const filled = fillMain('package org.wpilib;\n\nRobotBase.startRobot(org.wpilib.templates.timed.Robot::new);\n')
  assert.equal(filled, 'package first;\n\nRobotBase.startRobot(first.robot.Robot::new);\n')
})
