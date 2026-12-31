import { unzipSync, zipSync } from 'fflate';
import type { RuntimeAssets } from './assets.ts';
import type { JavaStyle } from './codestyle.ts';
import { Jvm } from './jvm.ts';
import { vendorJarPath, type VendorJar } from './vendor.ts';
import { WPILIB_GROUP } from './years.ts';

export interface Diagnostic {
  kind: 'ERROR' | 'WARNING' | 'MANDATORY_WARNING' | 'NOTE' | 'OTHER';
  /** Source path relative to the source root, e.g. `frc/robot/Robot.java`. */
  file: string | null;
  line: number;
  column: number;
  message: string;
}

export interface CompileOptions {
  /** JVM paths of extra jars, such as vendor libraries. */
  classpath?: string[];
  /** Vendor jars from `VendorLibraries.resolve`. */
  vendorJars?: VendorJar[];
  /** JVM paths of annotation processor jars. They are also on the compile classpath, as Lombok's annotations live in its processor jar. */
  processors?: string[];
  /** Annotation processor jars from `VendorLibraries.resolve`, only on the processor path. */
  processorJars?: VendorJar[];
  /** A jar of compiled classes to compile against, such as the robot code when compiling its tests. */
  classes?: Uint8Array;
}

export interface CompileResult {
  success: boolean;
  diagnostics: Diagnostic[];
  /** The compiled classes and resources, present when `success` is true. */
  jar?: Uint8Array;
  millis: number;
}

// One task at a time uses it
const CHANGED_JAR = '/files/frcdevwasm/changed.jar';

/** What the formatter or Error Prone's fixes made of some sources. */
export interface ChangedSources {
  success: boolean;
  diagnostics: Diagnostic[];
  /** The sources that changed, by the path they were given with. */
  files: Record<string, string>;
}

/**
 * javac in a long-lived JVM. Keeping one instance warm makes later builds much
 * faster than the first.
 */
export class JavaCompiler {
  private jvm?: Promise<{ jvm: Jvm; compiler: any; vendor: any }>;
  private readonly vendorWritten = new Set<string>();
  private queue: Promise<unknown> = Promise.resolve();
  private classesCount = 0;
  private compiled = false;

  private readonly assets: RuntimeAssets;

  constructor(assets: RuntimeAssets) {
    this.assets = assets;
  }

  /**
   * Starts the compiler JVM and compiles a small class against WPILib, so the first build finds javac and the WPILib
   * jars loaded. Skips the compile once a build has compiled or queued in this JVM.
   */
  async warmUp(): Promise<void> {
    if (this.compiled) return;
    await this.start();
    const rotation = `${WPILIB_GROUP[this.assets.year]}.math.geometry.Rotation2d`;
    const source = { 'FrcDevWasmWarmUp.java': `class FrcDevWasmWarmUp { Object rotation = new ${rotation}(); }` };
    await this.enqueue(async () => (this.compiled ? undefined : this.run(source, {})));
  }

  /**
   * Compiles sources against the WPILib classpath plus `options.classpath`.
   * Keys of `sources` are paths relative to the source root; non-Java files
   * are copied into the jar as resources. Annotation processing runs only
   * when `options.processors` lists processor jars.
   */
  compile(sources: Record<string, string | Uint8Array>, options: CompileOptions = {}): Promise<CompileResult> {
    this.compiled = true;
    return this.enqueue(() => this.run(sources, options));
  }

  /** Formats Java sources with \n line ends. `jars` hold Palantir Java Format. A source it cannot parse is an error in the diagnostics. */
  format(sources: Record<string, string>, style: JavaStyle, jars: VendorJar[]): Promise<ChangedSources> {
    return this.enqueue(async () => {
      const { jvm, compiler } = await this.start();
      const zipPath = this.writeSources(jvm, sources);
      const paths = await this.writeJars(jvm, jars);
      return this.changed(jvm, await compiler.format(zipPath, paths.join(':'), style.style, style.formatJavadoc, CHANGED_JAR));
    });
  }

  /** Compiles with Error Prone, whose jars are among `options.processorJars`, and returns the sources its fixes changed. */
  patch(sources: Record<string, string | Uint8Array>, options: CompileOptions, errorProneArgs: string[]): Promise<ChangedSources> {
    return this.enqueue(async () => {
      const { jvm, compiler } = await this.start();
      const zipPath = this.writeSources(jvm, sources);
      const { classpath, processorPath } = await this.paths(jvm, options);
      return this.changed(jvm, await compiler.patch(zipPath, classpath, processorPath, CHANGED_JAR, errorProneArgs.join(' ')));
    });
  }

  private async changed(jvm: Jvm, json: string): Promise<ChangedSources> {
    const result = JSON.parse(json) as Omit<ChangedSources, 'files'>;
    const files: Record<string, string> = {};
    if (result.success) {
      for (const [path, data] of Object.entries(unzipSync(await jvm.readFile(CHANGED_JAR)))) {
        if (path.endsWith('.java')) files[path] = new TextDecoder().decode(data);
      }
    }
    return { ...result, files };
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(task);
    this.queue = run.catch(() => undefined);
    return run;
  }

  /** Makes a downloaded vendor jar run without native code. Resolves to the same bytes when nothing needed to change. */
  transformVendorJar(jar: Uint8Array, name: string): Promise<Uint8Array> {
    const run = this.queue.then(async () => {
      const { jvm, vendor } = await this.start();
      const input = '/str/frcdevwasm-vendor-in.jar';
      const output = '/files/frcdevwasm/vendor-out.jar';
      jvm.writeFile(input, jar);
      let result: string;
      try {
        result = await vendor.transform(input, output);
      } finally {
        // A /str/ file in memory until it is replaced
        jvm.writeFile(input, new Uint8Array(0));
      }
      if (result !== 'changed') return jar;
      return jvm.readFile(output);
    });
    this.queue = run.catch(() => undefined);
    return run.catch((error: unknown) => {
      throw new Error(`Could not prepare ${name} for the browser: ${error instanceof Error ? error.message : String(error)}`);
    });
  }

  dispose(): void {
    this.jvm?.then(({ jvm }) => jvm.dispose(), () => undefined);
    this.jvm = undefined;
    this.vendorWritten.clear();
    this.compiled = false;
  }

  private start() {
    this.jvm ??= (async () => {
      const jvm = await Jvm.create({ loader: this.assets.jvmLoader });
      const lib = await jvm.runLibrary([this.assets.tools]);
      const compiler = await lib.dev.project516.frcdevwasm.tools.Compiler;
      const vendor = await lib.dev.project516.frcdevwasm.vendor.VendorTransform;
      return { jvm, compiler, vendor };
    })();
    this.jvm.catch(() => (this.jvm = undefined));
    return this.jvm;
  }

  private async writeJars(jvm: Jvm, jars: VendorJar[] = []): Promise<string[]> {
    const paths: string[] = [];
    for (const jar of jars) {
      const path = vendorJarPath(jar);
      // The key is part of the path, so a jar already written is the same jar
      if (!this.vendorWritten.has(path)) {
        jvm.writeFile(path, await jar.data());
        this.vendorWritten.add(path);
      }
      paths.push(path);
    }
    return paths;
  }

  private writeSources(jvm: Jvm, sources: Record<string, string | Uint8Array>): string {
    const encoder = new TextEncoder();
    const entries: Record<string, Uint8Array> = {};
    for (const [path, content] of Object.entries(sources)) {
      entries[path] = typeof content === 'string' ? encoder.encode(content) : content;
    }
    // Builds run one at a time, so fixed paths keep memory and storage from growing.
    const zipPath = '/str/frcdevwasm-sources.zip';
    jvm.writeFile(zipPath, zipSync(entries, { level: 0 }));
    return zipPath;
  }

  private async paths(jvm: Jvm, options: CompileOptions, classesPath?: string): Promise<{ classpath: string; processorPath: string }> {
    const vendorPaths = await this.writeJars(jvm, options.vendorJars);
    const classpath = [...(classesPath ? [classesPath] : []), ...vendorPaths, ...(options.classpath ?? []), ...this.assets.wpilibClasspath];
    const processors = options.processors ?? [];
    const processorPaths = [...processors, ...(await this.writeJars(jvm, options.processorJars))];
    return {
      classpath: [...classpath, ...processors].join(':'),
      processorPath: processorPaths.length ? [...processorPaths, ...classpath].join(':') : '',
    };
  }

  private async run(sources: Record<string, string | Uint8Array>, options: CompileOptions): Promise<CompileResult> {
    const started = performance.now();
    const { jvm, compiler } = await this.start();
    const zipPath = this.writeSources(jvm, sources);
    const outJar = '/files/frcdevwasm/build.jar';
    // javac keeps a jar it has opened and never rereads it, so each set of classes gets its own path
    const classesPath = options.classes ? `/str/frcdevwasm-classes-${++this.classesCount}.jar` : undefined;
    if (classesPath && options.classes) jvm.writeFile(classesPath, options.classes);
    const { classpath, processorPath } = await this.paths(jvm, options, classesPath);
    let json: string;
    try {
      json = await compiler.compile(zipPath, classpath, processorPath, outJar);
    } finally {
      // A /str/ file in memory until it is replaced
      if (classesPath) jvm.writeFile(classesPath, new Uint8Array(0));
    }
    const result = JSON.parse(json) as Omit<CompileResult, 'jar' | 'millis'>;
    const jar = result.success ? await jvm.readFile(outJar) : undefined;
    return { ...result, jar, millis: Math.round(performance.now() - started) };
  }
}
