# Future features

Features that are wanted and not built. Each entry says what the gap is, where the code is, and what done looks
like, so a session can pick one up without the history. Nothing here is started unless the entry says so.

Read `docs/operations/fork.md` first for how this fork is laid out, and `lessons/README.md` for the lesson format.
Work goes on a branch stacked on the newest open pull request of `Spybh66/windup-ide`. Pull requests target the
fork, never upstream. Commits follow Conventional Commits. `pnpm lint`, `pnpm check-lessons`, the learn tests and
`tsc --noEmit` must pass.

## Suggested first three

1. A lesson action that opens AdvantageScope on the right tab.
2. Checks that read poses, and checks that look at time.
3. Two gamepads from the keyboard.

Each one removes a workaround the lessons carry today.

## Lesson panel

### A lesson action that opens AdvantageScope

- Gap: the `layout` action does nothing (`apps/ide/src/learn/index.ts`, the action switch near line 134) and has no
  button. A learner has to set `wpilib.simView` to `both`, pick the tab, drag the field and choose the robot model
  by hand. The lessons that send the learner to AdvantageScope describe all of that in words.
- Where: the host can already send `load-layout` to the embedded AdvantageScope
  (`tools/advantagescope/patches/0008-*.patch`). The lesson format has `layout{name}` in
  `packages/learn/src/lesson.ts`.
- Done: a step can carry `{"type": "layout", "name": "kitbot-field"}`, the panel shows a button for it, and the
  button opens AdvantageScope beside the simulator with a stored layout: a 3D field with the KitBot model on
  `Odometry/EstimatedPose`, a swerve tab on `SwerveStates/Measured`, and a line graph. Layout files live with the
  track. The KitBot lessons that mention AdvantageScope use it.

### Checks that read poses and other structs

- Gap: an `nt` check reads numbers, booleans and text. A struct topic such as `Pose2d` or `ChassisVelocities`
  arrives as bytes (the dev bridge shows `{bytes: 24}`). The KitBot track has the learner log x, y and heading as
  three numbers so the checks can read them.
- Where: `packages/learn/src/checks.ts` (`nt`), `apps/ide/src/learn/evidence.ts` (what the panel samples),
  `packages/runtime/src/nt4-server.ts` (topic types such as `struct:Pose2d`).
- Done: an `nt` check can name a field of a struct, for example `"field": "x"` on a `struct:Pose2d` topic, for at
  least `Pose2d`, `Translation2d`, `Rotation2d` and `ChassisVelocities`. Unit tests cover the decoding.

### Checks about time

- Gap: an `nt` check passes if any sample since enable matched (`checks.ts`, lines 72 to 79). `withinSeconds` is
  the only time condition. There is no way to check "the robot stopped", "the value stayed above 10 for a second"
  or "this happened after that".
- Done: `nt` gains `sinceEnable` (as `hal` has), a `latest` mode that looks only at the newest sample, and
  `forSeconds`. The KitBot checks that could not say "back to zero" use them.

### Show the answer as a diff

- Gap: a learner who is stuck has hints and nothing else. The panel already knows the answer: the next lesson's
  checkpoint (`index.ts`, near line 94).
- Done: after two failed checks a "Compare with the answer" button opens the editor's diff view between the
  learner's file and the answer.

### Progress for mentors

- Gap: progress lives in one browser's storage and can be saved to a file by hand.
- Done: a page that reads several saved progress files and shows who is on which lesson. No server and no
  accounts.

### Question steps

- Done: a step type with a question and choices, checked in the panel, for ideas that have no code to check.

## Simulator and Driver Station

### Two gamepads from the keyboard

- Gap: the keyboard is gamepad 0 only (`apps/ide/src/driverstation/core.ts`, lines 110 to 128). The KitBot's own
  code uses a driver and an operator controller, so the lessons put everything on one.
- Done: a second key set drives gamepad 1, the panel shows both, and the KitBot track can move the fuel buttons to
  an operator controller.

### D-pad

- Gap: `>povs` is always `[0]`, from the keyboard and from a real controller (`core.ts`, near line 193).
- Done: POV values from a real controller's D-pad and from four keys.

### A simulated gyro for the swerve drive

- Gap: the handed-out drive is built with an empty gyro in simulation, so heading comes from wheel odometry and
  drifts a few degrees at start.
- Where: `lessons/kitbot-2026/shared/src/main/java/frc/robot/subsystems/drive/DriveConstants.java` (`get()`), and
  the gyro classes in `frc/lib/io/gyro`. The source of these files is the team's W8-Library, so the change belongs
  there first.
- Done: a simulated gyro that integrates the measured turn rate, and a lesson line that says so.

### Game pieces on the field

- Gap: the 3D field shows the robot and nothing it can pick up.
- Done: fuel on the field that the intake collects and the launcher throws, logged as poses so AdvantageScope
  draws them, with a count of scored pieces a lesson can check.

### Alliance and starting position

- Done: the Driver Station panel picks red or blue and a station number, the robot program reads them, and a
  lesson teaches the flip for field-relative driving on the red alliance.

### Battery sag on the Driver Station

- Done: the panel shows the simulated battery voltage and marks a brownout.

## Editor

- Run unit tests from the lesson panel, with a result per test (the `junit` check type exists and no KitBot lesson
  uses it).
- Share a project by link, and open a project from a GitHub repository.
- Plain-words help for compiler errors.

## Team use

- Rename the product. The page still says "FRC Dev WASM".
- A landing page with the team's tracks, colours and this season's robot model.
- Deploy to a real robot from the browser. Whether this is possible is not known.

## Lessons not written

- Red-alliance flip, slow mode and a button that resets the heading.
- Following a planned path. Whether a path library builds in the browser is not known.
- Unit tests for a command in simulation.
- Alerts and fault checking: tell the driver when a motor is not connected.
- Reading a stack trace and fixing a crash.
- Deploying, and a checklist before a match.
- Measuring encoder offsets and wheel radius on the built robot.
- Vision: correcting the pose from AprilTags. The vision code of W8-Library was left out of the handed-out files
  and would have to come back.
- How one drive request becomes four wheel speeds and angles, and what odometry is. These are reading lessons,
  because the drive code is handed out.

## Needs the owner

- The proxy Worker for vendor downloads, and the `CI_PROXY_URL` secret. The `java` and `java-browser` CI jobs
  fail without it. It needs a Cloudflare account.
- Merging the stack of open pull requests.
- The MK5n numbers in `TunerConstants` come from a third-party summary and must be checked against the built
  robot, with module positions, encoder offsets, gains and robot mass.
- A person reading the lesson text end to end.
