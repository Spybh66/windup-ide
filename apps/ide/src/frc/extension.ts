import { registerExtension, type IExtensionManifest } from '@codingame/monaco-vscode-api/extensions'
import { ExtensionHostKind } from '@codingame/monaco-vscode-extensions-service-override'
import type * as vscode from 'vscode'
import gettingStartedUrl from './getting-started.md?url'
import { cleanStaleCaches, clearCaches, formatBytes } from './cache'
import { requestClearSiteData } from '../siteData'
import { gitContributions } from '../git/manifest'
import { registerGit } from '../git/extension'
import { registerLocalFolder } from './localFolder'
import { createOutput } from './output'
import { openGitHubLink, takeGitHubLink } from './githubLink'
import { prefetchRuntime, whenIdle } from './prefetch'
import { offerStoredProjects, openRobotProject, suggestRobotProject } from './projects'
import { NotRobotProject, type FrcHost, type FrcServices, type FrcServicesFactory } from './services'
import { closeSimGui, getSimFrame, openSimGui } from './simView'
import { DEFAULT_SIM_VIEW, SIM_VIEWS, simViews } from './advantageScopeHost'
import { openLogInAdvantageScope, showAdvantageScope, showAdvantageScopeLayout } from './advantageScopeView'
import { DS_COMMANDS, registerDriverStation } from '../driverstation'
import { TUNING_COMMANDS, registerTuning } from '../tuning'
import { ABOUT_COMMANDS, registerAbout } from './about'
import { startDevBridge } from '../devbridge'
import { LEARN_COMMANDS, registerLearn } from '../learn'
import { recordOutput } from '../learn/evidence'
import { createAgentTerminal, registerShell } from './terminal'
import { OPEN_IN_TERMINAL } from './terminal/profile'
import { IMPORT_VENDOR_JARS } from './vendorLibraries'
import { FUEL_PROPERTIES, registerFieldFuel } from '../fieldfuel'
import { registerDefinitions } from '../robotmap/definition'
import { MAP_COMMANDS, MAP_PROPERTIES, MAP_VIEW, MAP_WELCOME, registerRobotMap } from '../robotmap'
import { createSources } from '../robotmap/sources'
import { LIVE_PROPERTIES, registerLiveValues } from '../livevalues'
import { copyProjectLink, watchProjectLinks } from './shareLink'
import { exportProjectAsZip, importProjectFromZip } from './zip'
import { realGitFolder, workspaceFolder } from '../workspace'
import { registerGitHubSessions } from '../git/githubSessions'
import { registerVscodeGit, vscodeGitBuilt } from '../git/vscodeGit'
import { registerVscodeWpilib, type VscodeWpilib } from './vscodeWpilib'
import { registerCopilot } from '../copilot/extension'
import { registerVscodeJava } from '../java/vscodeJava'
import { plainText } from '../plainText'

const CATEGORY = 'WPILib'

// With ownGit unset, VS Code's Git extension contributes the Git commands and views. The WPILib
// extension contributes project creation, build, simulate and vendor libraries, and tools until 2027,
// whose extension leaves them to desktop shortcuts. ownStartTool: the IDE contributes Start Tool.
const OPEN_LOG = 'wpilib.openLogInAdvantageScope'
// The logs a robot program writes: WPILib's own, and the compressed ones AdvantageKit writes
const LOG_FILE = 'resourceExtname == .wpilog || resourceExtname == .wpilogxz'

function frcManifest(ownGit: boolean, ownStartTool: boolean): IExtensionManifest {
  return {
    name: 'wpilib',
    publisher: 'frc-dev-wasm',
    displayName: 'WPILib',
    version: '0.0.1',
    engines: { vscode: '*' },
    activationEvents: ['*'],
    contributes: {
      // Breakpoints in Java files, which the Java debugger's own manifest allows only once Java language support runs
      breakpoints: [{ language: 'java' }],
      commands: [
        { command: 'wpilib.openRobotProject', title: 'Open Robot Project', category: CATEGORY },
        { command: 'wpilib.stopSimulation', title: 'Stop Robot Simulation', category: CATEGORY },
        { command: 'wpilib.openSimGui', title: 'Open Simulation GUI', category: CATEGORY },
        { command: OPEN_LOG, title: 'Open in AdvantageScope', category: CATEGORY },
        ...DS_COMMANDS, ...TUNING_COMMANDS, ...MAP_COMMANDS, ...LEARN_COMMANDS, ...ABOUT_COMMANDS,
        ...(ownStartTool ? [{ command: 'wpilib.startTool', title: 'Start Tool', category: CATEGORY }] : []),
        { command: IMPORT_VENDOR_JARS, title: 'Import Vendor Jars from Disk', category: CATEGORY },
        { command: 'wpilib.copyLink', title: 'Copy Link to This Project', category: CATEGORY },
        { command: 'wpilib.importZip', title: 'Import Project from Zip', category: CATEGORY },
        { command: 'wpilib.exportZip', title: 'Export Project as Zip', category: CATEGORY },
        { command: 'wpilib.clearCaches', title: 'Clear Caches', category: CATEGORY },
        { command: 'wpilib.clearSiteData', title: 'Clear Site Data', category: CATEGORY },
        { command: 'wpilib.openFolder', title: 'Open Folder...', category: 'File' },
        { command: 'wpilib.closeFolder', title: 'Close Folder', category: 'File' },
        { command: OPEN_IN_TERMINAL, title: 'Open in Integrated Terminal' },
        ...(ownGit ? gitContributions.commands! : [])
      ],
      menus: {
        'explorer/context': [
          { command: OPEN_IN_TERMINAL, group: 'navigation@30', when: 'resourceScheme == file' },
          { command: OPEN_LOG, group: 'navigation@31', when: LOG_FILE }
        ],
        ...(ownGit ? gitContributions.menus : {}),
        commandPalette: [...((ownGit && gitContributions.menus?.commandPalette) || []), { command: OPEN_IN_TERMINAL, when: 'false' }]
      },
      configuration: [
        // The IDE's own Source Control reads the user settings; VS Code's Git extension uses git config
        ownGit ? gitContributions.configuration : { ...gitContributions.configuration, properties: { 'git.corsProxy': gitContributions.configuration!.properties!['git.corsProxy'] } },
        {
          title: CATEGORY,
          properties: {
            'wpilib.javaLanguageSupport': {
              type: 'boolean',
              default: false,
              markdownDescription:
                'Runs the Language Support for Java (Red Hat) and Project Manager for Java extensions, which the WPILib 2027 installer bundles: completion, errors as you type, hover, go to definition and the Java Projects view. Only for WPILib 2027 projects. The first start takes about a minute and the language server uses over a gigabyte of memory. Turning it off takes a reload.'
            },
            'wpilib.simView': {
              type: 'string',
              enum: [...SIM_VIEWS],
              enumDescriptions: ['The Simulation GUI.', 'AdvantageScope, connected to the robot program.', 'AdvantageScope and the Simulation GUI.'],
              default: DEFAULT_SIM_VIEW,
              markdownDescription: 'What opens when a simulation starts. The Simulation GUI is still what enables the robot, so `advantagescope` alone suits a program that needs no Driver Station input.'
            },
            ...FUEL_PROPERTIES,
            ...MAP_PROPERTIES,
            ...LIVE_PROPERTIES,
            'wpilib.vendorProxy': {
              type: 'string',
              default: __DEFAULT_PROXY__,
              scope: 'application',
              markdownDescription:
                'The proxy for requests a browser cannot make itself: vendor libraries from maven servers that do not allow browser requests (CTRE, REV and others; jars are fetched directly when possible), the vendor library list, git remotes (its `/git` route, unless `git.corsProxy` is set) and GitHub sign-in. To use your own, deploy `packages/proxy` and set its address here. Empty turns the proxy off: vendor libraries can then only be imported from disk, and git in the browser needs `git.corsProxy`.'
            }
          }
        }
      ],
      // One project per window: a clone goes into the browser workspace and opens in place
      configurationDefaults: {
        // Java language support has a formatter too
        '[java]': { 'editor.defaultFormatter': 'frc-dev-wasm.wpilib' },
        ...(ownGit ? {} : { 'git.defaultCloneDirectory': '/workspace', 'git.openAfterClone': 'always' })
      },
      colors: ownGit ? gitContributions.colors : undefined,
      views: { explorer: [MAP_VIEW] },
      viewsWelcome: [MAP_WELCOME, ...((ownGit && gitContributions.viewsWelcome) || [])],
      walkthroughs: [
        {
          id: 'wpilib.gettingStarted',
          title: 'Get Started with FRC',
          description: `Create a robot project, build it, and run it in simulation.\nWindup IDE ${__APP_VERSION__}`,
          steps: [
            {
              id: 'create',
              title: 'Create a project',
              description: `Pick a template and a team number.\n[Create a New Project](command:wpilibcore.createNewProject)`,
              completionEvents: [`onCommand:wpilibcore.createNewProject`],
              media: { markdown: 'media/getting-started.md' }
            },
            {
              id: 'build',
              title: 'Build the robot code',
              description: `Compile the project with javac.\n[Build Robot Code](command:wpilibcore.buildCode)`,
              completionEvents: [`onCommand:wpilibcore.buildCode`],
              media: { markdown: 'media/getting-started.md' }
            },
            {
              id: 'simulate',
              title: 'Simulate the robot',
              description: `Run the robot program and open the simulation GUI.\n[Simulate Robot Code](command:wpilibcore.simulateCode)`,
              completionEvents: [`onCommand:wpilibcore.simulateCode`],
              media: { markdown: 'media/getting-started.md' }
            }
          ]
        }
      ]
    }
  }
}

async function clearAllCaches(api: typeof vscode, host: FrcHost, services: FrcServices): Promise<void> {
  const choice = await api.window.showWarningMessage(
    'Clear all caches?',
    {
      modal: true,
      detail:
        'Removes build output, the Java language server index and downloaded vendor libraries stored by the FRC tools, and any Cache Storage. Workspace files, Git data and saved credentials are not touched. The next build and tool start may take longer, and vendor libraries are downloaded again.'
    },
    'Clear Caches'
  )
  if (choice !== 'Clear Caches') return
  await services.stop()
  const before = (await navigator.storage.estimate()).usage ?? 0
  const removed = await clearCaches()
  const after = (await navigator.storage.estimate()).usage ?? 0
  const freed = formatBytes(Math.max(0, before - after))
  host.log(
    `Clear Caches: removed ${removed.entries} entries (${formatBytes(removed.bytes)}). ` +
      `Storage in use: ${formatBytes(before)} before, ${formatBytes(after)} after, ${freed} freed.\n`
  )
  const reload = await api.window.showInformationMessage(`Caches cleared, ${freed} freed. Reload to finish.`, 'Reload')
  if (reload === 'Reload') await api.commands.executeCommand('workbench.action.reloadWindow')
}

async function clearSiteData(api: typeof vscode, services: FrcServices): Promise<void> {
  const choice = await api.window.showWarningMessage(
    'Delete all Windup IDE data in this browser?',
    {
      modal: true,
      detail:
        'Deletes every robot project in the workspace, Git data, saved credentials, settings and caches, then reloads. This cannot be undone. Use WPILib: Export Project as Zip or push to Git first to keep a project. Folders opened from disk are not changed. Close other Windup IDE tabs first.'
    },
    'Delete Everything'
  )
  if (choice !== 'Delete Everything') return
  await services.stop()
  requestClearSiteData()
}

// vscodeWpilib: the WPILib extension, when it is built (loadVscodeWpilib)
export async function registerFrcExtension(createServices: FrcServicesFactory, vscodeWpilib: VscodeWpilib | undefined): Promise<void> {
  const vscodeGit = realGitFolder && (await vscodeGitBuilt())
  const ownStartTool = !vscodeWpilib?.manifest.contributes?.commands?.some((c) => c.command === 'wpilibcore.startTool')
  const extension = registerExtension(frcManifest(!vscodeGit, ownStartTool), ExtensionHostKind.LocalProcess)
  extension.registerFileUrl('media/getting-started.md', gettingStartedUrl)
  const api = await extension.getApi()

  const output = createOutput(api)
  const host: FrcHost = {
    vscode: api,
    write(text) {
      recordOutput(text)
      output.write(text)
    },
    log: output.log,
    showTerminal: output.showTerminal,
    async showSimGui(year) {
      const views = simViews(api.workspace.getConfiguration('wpilib').get('simView'))
      if (views.advantageScope) await showAdvantageScope()
      if (views.simGui) await openSimGui(year)
    },
    closeSimGui,
    getSimFrame,
    async git(args, cwd) {
      let out = ''
      try {
        const code = await gitHandle.cli(args, { out: (text) => (out += text), err: () => {} }, cwd, new AbortController().signal)
        return { code, out }
      } catch {
        return undefined
      }
    }
  }
  const services = createServices(host)

  const run = (task: () => Promise<unknown>) => async () => {
    try {
      await task()
    } catch (error) {
      if (error instanceof NotRobotProject) {
        host.write(`${error.message}\n`)
        void suggestRobotProject(api, services, error.message)
        return
      }
      host.write(`${error instanceof Error ? error.message : String(error)}\n`)
      void api.window.showErrorMessage(plainText(`WPILib: ${error instanceof Error ? error.message : String(error)}`))
    }
  }

  if (vscodeWpilib) {
    // What the IDE's own prompts open
    api.commands.registerCommand('wpilib.showCommands', () => api.commands.executeCommand('wpilibcore.openCommandPalette'))
    api.commands.registerCommand('wpilib.createNewProject', () => api.commands.executeCommand('wpilibcore.createNewProject'))
  }
  api.commands.registerCommand('wpilib.openRobotProject', run(() => openRobotProject(api, services)))
  api.commands.registerCommand('wpilib.stopSimulation', run(() => services.stop()))
  // The explorer passes the file that was clicked; with none, the user picks one of the project's logs
  api.commands.registerCommand(OPEN_LOG, async (resource?: vscode.Uri | string) => {
    try {
      // A caller such as a lesson passes a path as text
      const file = typeof resource === 'string' ? api.Uri.file(resource) : resource ?? (await api.window.showOpenDialog({ canSelectMany: false, filters: { Logs: ['wpilog', 'wpilogxz'] } }))?.[0]
      if (!file) return
      await openLogInAdvantageScope(file.path.slice(file.path.lastIndexOf('/') + 1), await api.workspace.fs.readFile(file))
    } catch (error) {
      void api.window.showErrorMessage(plainText(`WPILib: ${error instanceof Error ? error.message : String(error)}`))
    }
  })
  api.commands.registerCommand(
    'wpilib.openSimGui',
    run(async () => {
      const year = await services.runtimeYear()
      await openSimGui(year)
    })
  )
  if (ownStartTool) {
    api.commands.registerCommand(
      'wpilib.startTool',
      run(async () => {
        const tool = await api.window.showQuickPick(
          services.tools.map((t) => ({ label: t.label, id: t.id })),
          { placeHolder: 'Pick a tool' }
        )
        if (tool) await services.startTool(tool.id)
      })
    )
  }
  api.commands.registerCommand(IMPORT_VENDOR_JARS, run(() => services.importVendorJars()))
  api.commands.registerCommand('wpilib.clearCaches', run(() => clearAllCaches(api, host, services)))
  api.commands.registerCommand('wpilib.clearSiteData', run(() => clearSiteData(api, services)))
  api.commands.registerCommand('wpilib.copyLink', run(() => copyProjectLink(api, host)))
  api.commands.registerCommand('wpilib.importZip', run(() => importProjectFromZip(api)))
  api.commands.registerCommand('wpilib.exportZip', run(() => exportProjectAsZip(api)))
  registerLocalFolder(api)
  const gitHandle = registerGit(api, !vscodeGit)
  registerShell(api, services, gitHandle)
  if (vscodeGit) {
    registerGitHubSessions(api, gitHandle)
    void registerVscodeGit((process) => gitHandle.realGit(process))
  }
  if (vscodeWpilib) registerVscodeWpilib(vscodeWpilib, host, services, gitHandle)
  registerVscodeJava(api, services, host.log).catch((error: unknown) => host.log(`Java language support did not start: ${String(error)}\n`))
  registerCopilot(gitHandle, createAgentTerminal(api, services, gitHandle)).catch((error: unknown) => host.log(`GitHub Copilot did not start: ${String(error)}\n`))

  registerDriverStation(api)
  registerFieldFuel(api)
  const sources = createSources(api)
  registerRobotMap(api, sources)
  registerDefinitions(api, sources)
  registerLiveValues(api, sources)
  registerTuning(api, sources)
  registerAbout(api)
  // A lesson named in the address opens here and keeps the bridge from starting
  registerLearn(
    api,
    {
      build: () => services.build(),
      test: (tests, write) =>
        services.test({
          tests,
          write(text) {
            host.write(text)
            write(text)
          }
        }),
      simulate: () => services.simulate(),
      git: (args) => host.git(args, workspaceFolder.path),
      showLayout: showAdvantageScopeLayout
    },
    sources
  )
  startDevBridge(api, {
    build: () => services.build(),
    test: (tests) => services.test({ tests }),
    simulate: () => services.simulate(),
    stop: () => services.stop()
  })

  const status = api.window.createStatusBarItem(api.StatusBarAlignment.Left, 100)
  status.text = '$(circuit-board) WPILib'
  status.tooltip = 'Show WPILib commands'
  status.command = 'wpilib.showCommands'
  status.show()

  const linkedProject = watchProjectLinks(api)
  const link = takeGitHubLink()
  if (link !== undefined) void openGitHubLink(api, link).catch((error: unknown) => api.window.showErrorMessage(plainText(`Could not open the link: ${String(error)}`)))
  else if (!linkedProject) void offerStoredProjects(api, services).catch(() => undefined)

  // After the runtime download, so the two never compete
  void prefetchRuntime(api, services.runtimeYear()).then(() => {
    void services.prepareVendorLibraries()
    whenIdle(
      () => {
        void services.warmUp().catch(() => undefined)
        void services
          .robotProjects()
          .then((projects) => cleanStaleCaches({ hasRobotProject: projects.length > 0 }))
          .then((removed) => {
            if (removed.entries > 0) host.log(`Removed ${removed.entries} stale cache entries (${formatBytes(removed.bytes)}).\n`)
          })
          .catch(() => undefined)
      },
      30_000
    )
  })
}
