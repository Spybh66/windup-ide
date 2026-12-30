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

## Driver Station

`apps/ide/src/driverstation` adds Driver Station commands (enable teleop, autonomous or test, disable, emergency
stop) and a status bar item that shows the robot state while a simulation runs. Keyboard driving maps W A S D and
the arrow keys to the two sticks of joystick 0, and takes the real Driver Station keys: Enter disables, Space
e-stops, and `[` `]` `\\` held together enable. It sends the same `DriverStation` and `Joystick` bridge messages as
the Simulation GUI. Both can be open at once, and the one that sent last wins.

## Lessons

`packages/learn` is the lesson engine: the lesson format with its validation (`lessonProblems`), the check
evaluators (`compiles`, `junit`, `source`, `console`, `nt`, `hal`) and the state machine that walks a learner through
the steps and survives a reload. It has no browser or editor imports and is tested with `node --test`. Lessons live under `lessons/<track>/<folder>/`: a `lesson.json`, and one Markdown file for each step. A track's
`track.json` gives the order. `pnpm check-lessons` validates all of them, and CI runs it through `test:scripts`.
Lesson files are JSON, not YAML, so the checker needs no parser dependency.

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
| `nt` | topic values sampled every 100 ms while the robot is enabled, timed from the enable |
| `hal` | the simulation host's device snapshot |
| `junit` | a test run, of the named test or of all tests. Only pass or fail is known, not each test's result |

There are two tracks. `java-on-a-robot` has thirteen lessons on a Timed Robot project, which use `source`, `compiles`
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
