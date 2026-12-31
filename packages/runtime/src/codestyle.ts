// Reads what a build.gradle says about formatting and code cleanup: the Spotless plugin's formats, and Error Prone with
// the tasks that apply its fixes. Pure, so test/codestyle.mjs runs it under Node.
import { ASSIGNMENT, Evaluator, matchesPattern, oneLine, parseProperties, splitTop, statements, stripComments } from './gradle.ts';
import { CENTRAL, isSafeCoordinate, type VendorRequirement } from './vendor.ts';

/** Settings of `palantirJavaFormat()`. */
export interface JavaStyle {
  version: string;
  style: string;
  formatJavadoc: boolean;
}

/** One format of the `spotless` block: which files, and what is done to them in order. */
export interface SpotlessFormat {
  /** `java`, or the name given to `format`. Its tasks are spotless<Name>Apply and spotless<Name>Check. */
  name: string;
  targets: string[];
  excludes: string[];
  java?: JavaStyle;
  /** Spaces in place of each tab at the start of a line. */
  tabs?: number;
  trim?: boolean;
  newline?: boolean;
}

export interface CodeStyle {
  formats: SpotlessFormat[];
  /** build.gradle makes compileJava run spotlessApply first. */
  formatBeforeCompile: boolean;
  /** Error Prone, when the build has it: its jar, and the arguments it runs with. */
  errorProne?: { jar: VendorRequirement; args: string[] };
  /** Tasks that compile with Error Prone and write its fixes into the sources, by name. */
  patches: Map<string, { args: string[]; thenFormat: boolean }>;
  warnings: string[];
}

/** What Spotless 8.2 formats with when `palantirJavaFormat()` names nothing. */
export const PALANTIR: JavaStyle = { version: '2.80.0', style: 'PALANTIR', formatJavadoc: false };

const maven = (group: string, artifact: string, version: string): VendorRequirement => ({ group, artifact, version, repos: [CENTRAL], plain: true });
export const palantirJar = (style: JavaStyle): VendorRequirement => maven('com.palantir.javaformat', 'palantir-java-format', style.version);

// tasks.withType(JavaCompile) { }, compileJava { }, tasks.named('compileJava') { }
const COMPILE_TASK = /^tasks\.withType\(\s*JavaCompile(?:\.class)?\s*\)(?:\.configureEach)?$|^(?:tasks\.)?compileJava$|^tasks\.(?:named|getByName)\(\s*["']compileJava["']\s*(?:,\s*JavaCompile\s*)?\)$/;
const NEW_COMPILE_TASK = /^tasks\.(?:register|create)\(\s*["'](\w+)["']\s*,\s*JavaCompile(?:\.class)?\s*\)$/;
const FLAGS: Record<string, string> = {
  disableWarningsInGeneratedCode: '-XepDisableWarningsInGeneratedCode',
  allErrorsAsWarnings: '-XepAllErrorsAsWarnings',
  allDisabledChecksAsWarnings: '-XepAllDisabledChecksAsWarnings',
  allSuggestionsAsWarnings: '-XepAllSuggestionsAsWarnings',
  disableAllChecks: '-XepDisableAllChecks',
  disableAllWarnings: '-XepDisableAllWarnings',
  ignoreUnknownCheckNames: '-XepIgnoreUnknownCheckNames',
  ignoreSuppressionAnnotations: '-XepIgnoreSuppressionAnnotations',
};
const LEVELS: Record<string, string> = { disable: ':OFF', enable: '', warn: ':WARN', error: ':ERROR' };

export function readCodeStyle(source: string, properties = ''): CodeStyle {
  const gradle = stripComments(source);
  const style: CodeStyle = { formats: [], formatBeforeCompile: false, patches: new Map(), warnings: [] };
  const evaluator = new Evaluator(new Map(), parseProperties(properties));
  const strings = (args: string) => {
    const values = splitTop(args, ',').filter(Boolean).map((arg) => evaluator.evaluate(arg));
    return values.length && values.every((v) => typeof v === 'string') ? (values as string[]) : undefined;
  };
  const warn = (text: string, what: string) => style.warnings.push(`build.gradle: ${what} not applied: ${oneLine(text)}`);

  const spotless = /["']com\.diffplug\.spotless["']/.test(gradle);
  const errorProne = /["']net\.ltgt\.errorprone["']/.test(gradle);
  const formats = new Map<string, SpotlessFormat>();
  // A format with a step that cannot run here is left out whole: half of it would undo what Spotless does elsewhere
  const unread = new Set<string>();
  const shared: string[] = [];
  const own = new Map<string, string[]>();
  let enabled = true;

  for (const { text, blocks, opens } of statements(gradle)) {
    const [outer, inner] = blocks;
    const assigned = ASSIGNMENT.exec(text);
    if (assigned && !assigned[1].includes('.')) evaluator.define(assigned[1], assigned[2]);

    if (/\bcompileJava\b[\s\S]*\bdependsOn\b[\s\S]*\bspotless(?:Java)?Apply\b/.test(text) || (COMPILE_TASK.test(outer ?? '') && /^dependsOn\b[\s\S]*\bspotless(?:Java)?Apply\b/.test(text))) {
      style.formatBeforeCompile = spotless;
    }

    if (spotless && outer === 'spotless' && inner !== undefined && !opens) {
      const name = inner === 'java' ? 'java' : /^format\s*\(?\s*["'](\w+)["']/.exec(inner)?.[1];
      if (!name) {
        warn(`${inner} { ${text} }`, 'spotless format');
        continue;
      }
      const format = formats.get(name) ?? { name, targets: [], excludes: [] };
      formats.set(name, format);
      if (blocks.length > 2 || !step(text, format, strings)) {
        unread.add(name);
        warn(text, `spotless ${name} is`);
      }
    }

    if (!errorProne) continue;
    if (outer === 'dependencies' && blocks.length === 1) {
      const coordinate = /^errorprone\s*\(?\s*([\s\S]+?)\s*\)?$/.exec(text)?.[1];
      const [group, artifact, version] = String((coordinate && evaluator.evaluate(coordinate)) ?? '').split(':');
      if (artifact === 'error_prone_core' && isSafeCoordinate({ group, artifact, version: version ?? '' })) style.errorProne = { jar: maven(group, artifact, version), args: [] };
      else if (coordinate) warn(text, 'errorprone library is');
      continue;
    }
    const task = NEW_COMPILE_TASK.exec(outer ?? '')?.[1];
    if (!task && !COMPILE_TASK.test(outer ?? '')) continue;
    const args = task ? (own.get(task) ?? []) : shared;
    if (task) own.set(task, args);
    // checks = checks.findAll { !others.contains(it) }
    const filter = /^(\w+)\s*=\s*(\w+)\.findAll$/.exec(blocks.at(-1) ?? '');
    const without = /^!\s*(\w+)\.contains\(\s*it\s*\)$/.exec(text)?.[1];
    if (filter && without) {
      const [list, drop] = [evaluator.evaluate(filter[2]), evaluator.evaluate(without)];
      if (Array.isArray(list) && Array.isArray(drop)) evaluator.define(filter[1], JSON.stringify(list.filter((item) => !drop.includes(item))));
      continue;
    }
    if (task && /^finalizedBy\b[\s\S]*\bspotless(?:Java)?Apply\b/.test(text)) style.patches.set(task, { args: [], thenFormat: true });
    const option = blocks[1] === 'options.errorprone' ? text : /^options\.errorprone\.([\s\S]+)$/.exec(text)?.[1];
    if (option === undefined) continue;
    const read = errorProneOption(option, evaluator, strings);
    if (read === undefined) warn(text, 'errorprone setting');
    else if (typeof read === 'boolean') {
      if (!task) enabled = read;
    } else args.push(...read);
  }

  style.formats = [...formats.values()].filter((format) => !unread.has(format.name));
  for (const format of style.formats) if (format.name === 'java' && !format.targets.length) format.targets.push('src/*/java/**/*.java');
  if (style.errorProne) {
    for (const [task, args] of own) {
      if (!args.some((arg) => arg === '-XepPatchLocation:IN_PLACE')) continue;
      style.patches.set(task, { args: [...shared, ...args], thenFormat: style.patches.get(task)?.thenFormat ?? false });
    }
    style.errorProne.args = shared;
  }
  for (const [task, { args }] of style.patches) if (!args.length) style.patches.delete(task);
  if (!enabled) style.errorProne = undefined;
  return style;
}

/** Applies a statement of a spotless format, and returns whether it could be read. */
function step(text: string, format: SpotlessFormat, strings: (args: string) => string[] | undefined): boolean {
  const call = /^(\w+)\s*(?:\(([\s\S]*?)\)|([\s\S]*))((?:\s*\.\s*\w+\([^)]*\))*)$/.exec(text);
  if (!call) return false;
  const [, name, inParens, bare, chain] = call;
  const args = (inParens ?? bare ?? '').trim();
  if (name === 'target' || name === 'targetExclude') {
    const patterns = strings(args);
    if (!patterns || chain) return false;
    format[name === 'target' ? 'targets' : 'excludes'].push(...patterns);
    return true;
  }
  if (name === 'palantirJavaFormat' && format.name === 'java') {
    const version = args ? strings(args)?.[0] : PALANTIR.version;
    if (!version) return false;
    const java = { ...PALANTIR, version };
    for (const [, option, value] of chain.matchAll(/\.\s*(\w+)\(\s*([^)]*?)\s*\)/g)) {
      const style = option === 'style' ? strings(value)?.[0] : undefined;
      if (style) java.style = style;
      else if (option === 'formatJavadoc' && /^(?:true|false)$/.test(value)) java.formatJavadoc = value === 'true';
      else return false;
    }
    format.java = java;
    return isSafeCoordinate(palantirJar(java));
  }
  if (chain) return false;
  if (name === 'trimTrailingWhitespace' && !args) format.trim = true;
  else if (name === 'endWithNewline' && !args) format.newline = true;
  else if (/^(?:leadingTabsToSpaces|indentWithSpaces)$/.test(name) && /^\d*$/.test(args)) format.tabs = Number(args || 4);
  else return false;
  return true;
}

/** Error Prone's arguments for a statement on `options.errorprone`, true or false for `enabled`, or undefined when it cannot be read. */
function errorProneOption(text: string, evaluator: Evaluator, strings: (args: string) => string[] | undefined): string[] | boolean | undefined {
  const set = /^(\w+)\s*=\s*([\s\S]+)$/.exec(text);
  if (set) {
    const value = evaluator.evaluate(set[2]);
    if (set[1] === 'enabled' && typeof value === 'boolean') return value;
    if (FLAGS[set[1]] && typeof value === 'boolean') return value ? [FLAGS[set[1]]] : [];
    // Error Prone takes its arguments split at spaces
    if (set[1] === 'excludedPaths' && typeof value === 'string' && !/\s/.test(value)) return [`-XepExcludedPaths:${value}`];
    return undefined;
  }
  const call = /^([\w.]+)\s*\(?\s*([\s\S]*?)\s*\)?$/.exec(text);
  if (!call) return undefined;
  if (call[1] === 'errorproneArgs.add') {
    const value = evaluator.evaluate(/^[\w.]+\s*\(([\s\S]*)\)$/.exec(text)?.[1] ?? '');
    return typeof value === 'string' && !/\s/.test(value) ? [value] : undefined;
  }
  const values = strings(call[2]);
  if (!values || values.some((value) => /\s/.test(value))) return undefined;
  if (call[1] in LEVELS) return values.map((check) => `-Xep:${check}${LEVELS[call[1]]}`);
  if (call[1] === 'option') return [`-XepOpt:${values.join('=')}`];
  return undefined;
}

/** Whether a format covers a file, given its path in the project. Like Spotless, never the build output or git's own files. */
export function isFormatted(format: SpotlessFormat, path: string): boolean {
  if (/^(?:build|\.gradle|\.git)\//.test(path)) return false;
  return format.targets.some((target) => matchesPattern(path, target)) && !format.excludes.some((exclude) => matchesPattern(path, exclude));
}

/** The steps of a format that work on any text, for text with \n line ends. */
export function tidyText(format: SpotlessFormat, text: string): string {
  if (format.tabs) text = text.replace(/^[ \t]*\t[ \t]*/gm, (indent) => indent.replaceAll('\t', ' '.repeat(format.tabs!)));
  if (format.trim) text = text.replace(/[ \t]+$/gm, '');
  if (format.newline) text = `${text.replace(/[ \t\n]+$/, '')}\n`;
  return text;
}
