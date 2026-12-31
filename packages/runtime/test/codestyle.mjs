// What codestyle.ts reads from a build.gradle.
// Usage: node test/codestyle.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { isFormatted, readCodeStyle, tidyText } from '../src/codestyle.ts';

const PLUGINS = `plugins {
  id "net.ltgt.errorprone" version "4.3.0"
  id 'com.diffplug.spotless' version '8.2.1'
}
`;

test('reads the formats of a spotless block and that they run before a compile', () => {
  const style = readCodeStyle(`${PLUGINS}
project.compileJava.dependsOn("spotlessApply")
spotless {
  java {
    target '**/*.java' // all of them
    targetExclude '**/generated/**', 'third_party/**'
    palantirJavaFormat()
    trimTrailingWhitespace()
    endWithNewline()
  }
  format 'misc', {
    target '**/*.gradle', '**/.gitignore'
    leadingTabsToSpaces(2)
  }
}`);
  assert.deepEqual(style.warnings, []);
  assert.equal(style.formatBeforeCompile, true);
  assert.deepEqual(style.formats, [
    {
      name: 'java',
      targets: ['**/*.java'],
      excludes: ['**/generated/**', 'third_party/**'],
      java: { version: '2.80.0', style: 'PALANTIR', formatJavadoc: false },
      trim: true,
      newline: true,
    },
    { name: 'misc', targets: ['**/*.gradle', '**/.gitignore'], excludes: [], tabs: 2 },
  ]);
  const [java, misc] = style.formats;
  assert.ok(isFormatted(java, 'src/main/java/frc/robot/Robot.java'));
  assert.ok(!isFormatted(java, 'src/main/java/frc/robot/generated/Tuner.java'));
  assert.ok(!isFormatted(java, 'build/generated/A.java'));
  assert.ok(isFormatted(misc, 'build.gradle'));
  assert.ok(isFormatted(misc, '.gitignore'));
});

test('reads the settings of palantirJavaFormat', () => {
  const [java] = readCodeStyle(`${PLUGINS}spotless { java { palantirJavaFormat('2.50.0').style("GOOGLE").formatJavadoc(true) } }`).formats;
  assert.deepEqual(java.java, { version: '2.50.0', style: 'GOOGLE', formatJavadoc: true });
  assert.deepEqual(java.targets, ['src/*/java/**/*.java']);
});

test('leaves out a format with a step it cannot run, and says so', () => {
  const style = readCodeStyle(`${PLUGINS}spotless {
  java { googleJavaFormat() }
  format 'misc', { target '*.md'; endWithNewline() }
}`);
  assert.deepEqual(style.formats.map((f) => f.name), ['misc']);
  assert.deepEqual(style.warnings, ['build.gradle: spotless java is not applied: googleJavaFormat()']);
  assert.deepEqual(readCodeStyle(`spotless { java { palantirJavaFormat() } }`).formats, [], 'without the plugin there is no block to read');
});

test('reads a task that applies the fixes of Error Prone', () => {
  const style = readCodeStyle(`${PLUGINS}
dependencies { errorprone("com.google.errorprone:error_prone_core:2.42.0") }
tasks.withType(JavaCompile).configureEach {
  options.errorprone.disable("UnusedVariable")
}
tasks.register('patchJava', JavaCompile) {
  def checks = ['EqualsHashCode', 'StringSplitter']
  def risky = ['StringSplitter']
  checks = checks.findAll { !risky.contains(it) }
  options.errorprone {
    allErrorsAsWarnings = true
    errorproneArgs.add('-XepPatchLocation:IN_PLACE')
    errorproneArgs.add('-XepPatchChecks:' + checks.join(','))
  }
  finalizedBy 'spotlessApply'
}`);
  assert.deepEqual(style.warnings, []);
  assert.equal(style.errorProne.jar.version, '2.42.0');
  assert.deepEqual([...style.patches], [
    ['patchJava', { args: ['-Xep:UnusedVariable:OFF', '-XepAllErrorsAsWarnings', '-XepPatchLocation:IN_PLACE', '-XepPatchChecks:EqualsHashCode'], thenFormat: true }],
  ]);
});

test('tidies text as the steps of Spotless do', () => {
  const format = { name: 'misc', targets: [], excludes: [], tabs: 4, trim: true, newline: true };
  assert.equal(tidyText(format, '\ta  \n  \tb\tc\n\n \n'), '    a\n      b\tc\n');
  assert.equal(tidyText(format, ''), '\n');
});
