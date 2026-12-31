# This fork

Windup IDE is a fork of [Project516/frc-dev-wasm](https://github.com/Project516/frc-dev-wasm), kept by FRC Team 3467.
It adds AdvantageScope as the main simulation view, a small Driver Station and a tutorial mode. The licence is
AGPL-3.0, the same as upstream: anyone who uses a deployed copy must be offered this repository's source.

## Rules for changes

- **Additive.** Our code lives in new folders (`apps/ide/src/learn`, `apps/ide/src/driverstation`, `packages/learn`,
  `packages/lessons`) and new patch files. Edits to upstream files stay small: a registration line, a setting, a
  script entry. This is what keeps the weekly upstream merge cheap.
- **Generic fixes go upstream.** A fix that is not about our features is offered to upstream first, and to
  AdvantageScope when it is in a patch under `tools/advantagescope/patches`.
- Everything in [AGENTS.md](../../AGENTS.md) still applies, except rule 6 ("No custom landing pages or
  dashboards"), which our tutorial sidebar and Driver Station break on purpose.

## Merging upstream

`.github/workflows/upstream-sync.yml` opens a pull request from the branch `upstream-sync` every Tuesday when
upstream has new commits. Merge it with a merge commit, not a squash, so the next sync sees upstream's commits.

Two cases need a merge by hand:

- The merge has conflicts, so the job fails.
- Upstream changed a workflow file. The token of a workflow may not push such a change, so the push is refused.

```sh
git remote add upstream https://github.com/Project516/frc-dev-wasm.git
git fetch upstream
git checkout -B upstream-sync origin/master
git merge upstream/master
git push --force origin upstream-sync
```

After a merge, check that every file in `tools/advantagescope/patches` still applies (`pnpm build:advantagescope`).

## Name

The product is called Windup IDE. The name is written in these upstream files, so a merge can conflict there:

- `apps/ide/index.html`, `apps/ide/src/setup.ts` (window title, product name) and `apps/ide/src/frc/extension.ts`
  (Get Started, Clear Site Data)
- `apps/ide/src/frc/terminal/builtins.ts`, `ghcli.ts` and `pty.ts` (the shell's greeting and help)
- `apps/ide/src/copilot/extension.ts` and `tools.ts` (what Copilot is told)
- the tests that look for it: `smoke`, `terminal`, `gh`, `junit`, `junitTeam` and `wpilib2027` in `apps/ide/tests`
- `README.md`

Everything else keeps upstream's name on purpose. Storage keys, the browser's file store, command ids, the
`frc-dev-wasm` publisher, the `frcDevWasm` globals and the package names are identifiers: a changed storage key
loses users' projects. The About dialog and the README name FRC Dev WASM and Project516 as what this is based on,
and must keep doing so. `apps/about` is upstream's own site, which this fork does not deploy.

## Working without the full build

`pnpm build:all` needs bash, tar, python3, a C linker, emsdk and Rust, and does not run on Windows outside WSL.
`pnpm fetch-runtime` downloads the built `apps/ide/public/runtime/` from the latest successful CI run of master, so
`pnpm dev` works without that toolchain. It needs the GitHub CLI, signed in. CI keeps the artifact for one day, so
run CI on master again when the download reports that it is gone.

## Simulation view

The setting `wpilib.simView` picks what opens when a simulation starts: `simgui` (the default), `advantagescope` or
`both`. AdvantageScope opens in the tab that WPILib: Start Tool uses and is driven through patch
`0008-host-control.patch`: the IDE posts `connect`, `load-layout` and `default-preferences` messages to its page.
On first use the IDE sets AdvantageScope's coordinate system to the field centre, which is what WPILib 2027 uses.
The default stays `simgui` until the Driver Station panel can enable the robot without the Simulation GUI.

AdvantageScope Lite shows nothing but a notice in a frame below 800 by 400 pixels, so its tab draws the page at that size
and scales it down.

A lesson step opens it beside the simulator with `{"type": "layout", "name": "kitbot-field"}`. The name is a file in the
track's `layouts` folder, `lessons/<track>/layouts/kitbot-field.json`, and it replaces the tabs AdvantageScope has open.
The file is the state AdvantageScope Lite saves for itself. To make one, arrange the tabs in the IDE, then run this in
the browser's console and save what it copies:

```js
copy(localStorage.getItem(Object.keys(localStorage).find((key) => /^AdvantageScopeLite\/.*\/state$/.test(key))))
```

The key carries AdvantageScope's version. Open every layout again after AdvantageScope is updated.

## Driver Station

`apps/ide/src/driverstation` adds Driver Station commands (enable teleop, autonomous or test, disable, emergency
stop) and a status bar item that shows the robot state while a simulation runs. Keyboard driving plays gamepad 0 with
the driver's keys and gamepad 1 with the operator's (`DRIVER_KEYS` and `OPERATOR_KEYS` in `core.ts`, listed for users in
`docs/user/driver-station.md`), and takes the real Driver Station keys: Enter disables, Space
e-stops, and `[` `]` `\\` held together enable. A real controller takes gamepad 1 from the operator's keys. The panel shows
the battery from the `Systemcore` device's `>vin_voltage`. It sends the same `DriverStation` and `Joystick` bridge messages as
the Simulation GUI. Both can be open at once, and the one that sent last wins.

## Fuel on the field

`apps/ide/src/fieldfuel` simulates fuel, the 2026 game piece, beside a running program when `wpilib.fieldFuel` is on. The
Driver Station panel and a lesson's `fuel` button set it. The robot program has no code for it: the page reads the
robot's pose and its two rollers from NetworkTables and publishes under `/FieldFuel`:

| Topic | Value |
| --- | --- |
| `Positions` | every piece on the field, as `Translation3d[]`. An AdvantageScope 3D field draws it as a game piece |
| `Held` | pieces in the robot. It starts with 8 and holds 30 |
| `ScoredBlue`, `ScoredRed` | pieces that fell into each hub, which an `nt` check can read |

`wpilib.fieldFuelTopics` names the topics it reads, by default those of the KitBot lessons. Intake is the launcher
pulling in with the feeder turning back, a launch is both turning forward, and the launcher's speed sets how far the
fuel goes. Facing a hub, a launcher at 65 turns per second scores from 2.5 to 3 meters and one at 78, its full speed at
the KitBot's launch voltage, from 4 to 4.5, so fuel sent before the launcher is up to speed falls short. Nothing is published
before the program reports a pose, because the server takes the robot's clock from its first value.

It leaves out a lot: pieces pass through each other, the robot drives through a hub, and the count, the hopper's size
and the launch angle are plausible numbers, not measured ones.

## Robot Map

`apps/ide/src/robotmap` reads a project's Java source with a small reader of its own. The Java language server would be
exact, but it is off by default and needs over a gigabyte of memory. The reader has no types beyond the project's own
classes. When it is not sure it leaves a thing out. `KINDS` in `map.ts` lists the devices it knows.

Go to Definition (`definition.ts`) uses the same reader, and steps aside when the Java language server is on.

The warnings (`warnings.ts`) must give nothing on correct code. Before you change a rule, run it on every example and
template under `apps/ide/public/runtime/2027/vscode-wpilib/resources/java/src` and on the lessons' checkpoints. All of
them gave no warning when the rules were written.

A vendor's or WPILib's rename makes entries disappear and breaks nothing else, so look at the map after an update of
WPILib, with the examples it ships.

## Crashes and slow loops

`apps/ide/src/runhelp` reads what a running program prints. It depends on WPILib's wording: `Unhandled exception`, the
stack trace after it, and the list of times that `Tracer` prints for a slow loop. When an update of WPILib changes the
wording the notes stop and nothing else breaks, so crash a program on purpose after an update.

The list of times names a subsystem or a command only for commands v2. Commands v3 and AdvantageKit run everything in
`robotPeriodic()`, so for them the note goes no deeper than that.

## Live values and tuning

`apps/ide/src/livevalues` shows values in the editor and `apps/ide/src/tuning` is the Tuning panel. Both read topics from
the page's NetworkTables server and match them to the source with the Robot Map's reader (`robotmap/project.ts`). The
names in front of a topic come from the libraries, and an update can change them: `/AdvantageKit/RealOutputs/` for
`recordOutput`, `/AdvantageKit/` for inputs, `/Telemetry/` and `/Tunables/` for WPILib.

An enum is marked when the logged expression is a field, or `this.` and a field, of that enum, or an `@AutoLogOutput` or
`@AutoLog` member of it. A method call given to `recordOutput` is not followed.

A number is saved only when one place in the source fits both the topic's name and the value the program started with.
When that is not certain the panel says why, because a wrong constant is worse than none.

## Lessons

`packages/learn` is the lesson engine: the lesson format with its validation (`lessonProblems`), the check
evaluators (`compiles`, `junit`, `source`, `console`, `nt`, `hal`, `question`) and the state machine that walks a learner through
the steps and survives a reload. It has no browser or editor imports and is tested with `node --test`. Lessons live under `lessons/<track>/<folder>/`: a `lesson.json`, and one Markdown file for each step. A track's
`track.json` gives the order. `pnpm check-lessons` validates all of them, and CI runs it through `test:scripts`.
Lesson files are JSON, not YAML, so the checker needs no parser dependency.

A lesson with `"standalone": true` does not continue the lesson before it. It starts from its own `checkpoint`, and its
answer is its `solution` folder, which must differ from the checkpoint. **Compare with the finished code** shows only
once every hint of the step has been read. The `robot-bugs` track uses it for programs with a bug in them. Tracks are
listed in the order of their folder names.

`apps/ide/src/learn` shows a lesson in the secondary side bar. It opens from `?lesson=<id>` in the page address, and
the list of lessons opens from `?lessons`, the Lessons item in the status bar or the command `Lessons: Open Lesson`.
Progress is kept in the browser's local storage. [lessons/README.md](../../lessons/README.md) explains how to write a
lesson. A lesson works on the
project that is open. With none open, the view offers to create or open one, and the lesson returns after the page
reloads because the tab remembers it. `Lessons: Close the Lesson` ends it.

What the checks look at:

| Check | Evidence |
| --- | --- |
| `source` | the saved file in the open project |
| `compiles` | a build of the project |
| `console` | text written to the WPILib terminal since the simulation last started |
| `nt` | topic values sampled every 100 ms while the robot is enabled, timed from the enable. `field` reads one field of a `Pose2d`, `Translation2d`, `Rotation2d` or `ChassisVelocities`, `latest` looks only at the newest sample and `forSeconds` wants the value to hold |
| `hal` | the simulation host's device snapshot |
| `git` | the output of a git command that only reads, run in the open project |
| `question` | the choice the learner made in the lesson view. It is not stored, only that the step is done |
| `junit` | a test run, of the named test or of all tests. The lesson lists the result of each test, with the message of one that failed |

The tracks are listed in the order of their folder names. `java-on-a-robot` has thirteen lessons on a Timed Robot project, which use `source`, `compiles`
and `console` checks. `kitbot-2026` has twenty-four lessons on a Command v3 Robot project. They build the program for a 2026 KitBot on a
swerve drive with Commands v3 and AdvantageKit, and their checks on what the robot does are mostly `nt` checks on
the topics AdvantageKit publishes under `/AdvantageKit`: numbers, and in a few lessons a text or a true or false value.
The lessons on tunable numbers and on choosing an autonomous routine also check `/Tunables/Tuning`, where the learner
edits a number on the running robot. `a-sensor` has the only `hal` check, on digital input 0, and `save-a-log` has a
`console` check. No lesson uses a `junit` check, so that type does not run in an IDE through a lesson.

The KitBot's drive is four swerve modules. Its code is the files under `src/main/java/frc`, which come from the
team's W8-Library. The lessons hand them out and never have the learner change them: the learner writes the
commands in `first.robot.commands.DriveCommands`, the bindings, the logging, the autonomous routines and the
fuel mechanism. `frc/robot/generated/TunerConstants.java` describes the robot to the drive code. Its header says which
of its numbers are for MK5n modules and which are still another robot's, and all of them must be made again for a
robot that is built.

The files that are handed out are the same in every lesson, so they are stored once, in
`lessons/kitbot-2026/shared`, at the paths they have in a project: the `frc` sources, `build.gradle`, the three
files in `vendordeps`, `Main.java`, and the template's `ExampleAuto.java` and `ExampleTeleop.java`, emptied
because they read fields the KitBot's `Robot` class does not have. `shared` is not a lesson and is not named in
`track.json`. The `checkpoint` list of every lesson still names the whole project as it stands when the lesson
starts. A file on that list is read from the lesson's own `checkpoint` folder when it is there, and from `shared`
otherwise. A lesson's `checkpoint` folder holds only the files the learner writes.

The start state of every lesson has been built in a locally served IDE, and lessons 7 to 24 have been walked in
the lesson panel on their finished code with every check passing. Lessons 1 to 6 were walked before the line that
tells the drive where it starts was added to the given code. In those walks a script pressed the keys and set the
tunable numbers and the sensor input; the sensor input has also been set by hand in the Simulation GUI.
The last lesson adds a hardware class for a
fuel roller on a Kraken X60 motor. Classes for real hardware run only on a real robot: the simulator keeps the
simulated classes, so that lesson's checks are `source` and `compiles`.

`our-competition-code` goes on from the finished KitBot program, so its `track.json` names `kitbot-2026` as `shared` and
its checkpoints use those files. Its first lesson has the learner read eight files of the team's 2026 robot, Perry, which
are copied unchanged into `lessons/our-competition-code/shared/perry` from
`WHS-FRC-3467/Skip-5.16-Offseason-Perry` at commit `5918dba`. They are GPLv3, keep their headers, and are not built. The
speeds of the shot table in the last two lessons were measured in the field fuel simulation, so a change to its launch
model means measuring them again.

`learn-git` needs no robot code. Its lessons work on the learner's own repository, so they have no checkpoints and
their checks are mostly `git` checks. They need the git built for the browser: the fallback of browsers without the
origin private file system has no `merge` or `revert`. Its lesson on GitHub asks questions only, because a check cannot
sign in for the learner.

### Visuals in a step

A step's Markdown can hold a drawing the learner can play with, as a fenced block that starts with `visual` and a name.
[lesson-visuals.md](lesson-visuals.md) lists them for lesson authors. `packages/learn/src/visuals.ts` has the names and
options, so `pnpm check-lessons` reports an unknown visual, a bad option or a missing description. `renderMarkdown`
turns the block into a figure that holds only the escaped description, and `apps/ide/src/visuals` draws into that
figure: `math.ts` has the numbers without browser imports (`pnpm --filter @frc-dev-wasm/ide test:visuals`), `kit.ts` the
sliders, buttons and the clock, and each other file is one drawing. The lesson panel keeps a step's text and drawings
while the step is on screen, and stops them when it changes.

The live drawings get a `World` (`world.ts`), which is what a drawing may see of the IDE. `live.ts` reads the robot and
the rollers from the topics in `fieldfuel/topics.ts`, and `fuelFlow` in `fieldfuel/core.ts` says what the rollers do with
fuel, for the field and for the drawing.

`robot3d.ts` draws the KitBot with plain WebGL (`scene.ts`), because no 3D library is installed. `solid.ts` has the shapes,
the camera and the picking, and `partCode.ts` finds a part through the Robot Map's reader. `kitbotModel.ts` names
the parts and has the simplified swerve drive. The rest of the robot is `kitbot.bin`, which
`node scripts/build-kitbot-model.mjs` makes from the 2026 KitBot that comes with AdvantageScope, so it needs the built
runtime or a path to that `model.glb`. FIRST's CAD has a tank drive, which is left out like its bumpers and screws. The file is
in git, so the build does not need the original. AdvantageScope downloads the original from
[AdvantageScopeAssets](https://github.com/Mechanical-Advantage/AdvantageScopeAssets), under a BSD licence whose notice
must go with every copy: `kitbot.LICENSE.txt`, beside the model.

`kitbotSide.ts` has the rollers, at the places they have in the model, and the ways fuel takes past them, and a test keeps every roller turning the way the
fuel on it goes. Videos are files in a lesson's `media` folder. The catalog bundles only their addresses, and
`check-lessons` limits their size to `MAX_VIDEO_BYTES`.

Words in the text can point at a line of code or a part of a drawing. `packages/learn/src/links.ts` reads them and finds
the text, and `apps/ide/src/learn/links.ts` marks it. A drawing with parts returns `mark` and `choose`, and
`VISUAL_PARTS` names its parts for the checker.

To add one, write its rule in `RULES` and its drawing in `DRAWINGS`. The compiler asks for the second when the first is there.

## Hosting and the proxy

[Hosting](hosting.md) has the owner's steps: two Cloudflare secrets and the first deploy. Until they are done, the
Deploy workflow fails before it builds, and the `java` and `java-browser` suites fail because there is no proxy to
answer them. The required `ci` job fails with them. `hosting/site-worker` and `apps/ide/public/_headers` are ours.

Upstream files edited for this:

- `.github/workflows/deploy.yml` deploys on a push to `master` instead of a release, to Cloudflare, and sets the proxy.
  `ci.yml` uses the team's proxy when there is no `CI_PROXY_URL` secret or `FRC_PROXY_URL` variable. The nightly job of
  `ci.yml` and `deploy-about.yml` run only in upstream's repository. `scripts/ci-changes.sh` runs no suites for
  `hosting`, whose test is in `test:scripts`.
- `packages/proxy/wrangler.jsonc` has this fork's name and site address and no custom domain. Keep ours when a merge conflicts.
- `apps/ide/vite.config.ts`, `apps/ide/src/appVersion.d.ts`, `apps/ide/src/frc/extension.ts`, `scripts/ci-proxy.mjs`,
  `scripts/fetch-deps.mjs`, `packages/runtime/test/scenarios.ts` and the suites `copilot`, `gh` and `gitBrowser` take
  the default proxy from `scripts/proxy-url.ts`.
- `apps/ide/index.html`, `README.md`, `docs/user/proxy.md`, `git.md` and `privacy.md`, and `docs/operations/release.md`
  and `building.md` have the addresses.
