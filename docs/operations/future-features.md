# Future features

Features that are wanted and not built. Each entry says what the gap is, where the code is, and what done looks
like, so a session can pick one up without the history. Nothing here is started unless the entry says so.

Read `docs/operations/fork.md` first for how this fork is laid out, and `lessons/README.md` for the lesson format.
Work goes on a branch stacked on the newest open pull request of `Spybh66/windup-ide`. Pull requests target the
fork, never upstream. Commits follow Conventional Commits. `pnpm lint`, `pnpm check-lessons`, the learn tests and
`tsc --noEmit` must pass.

## Suggested first

Two gamepads from the keyboard. It removes a workaround the lessons carry today.

## Lesson panel

### Lessons that use the newer checks and buttons

- Gap: no lesson has a `question` check, a `layout` button, or an `nt` check with `field`, `latest` or `forSeconds`.
  `lessons/README.md` does not describe them. `docs/operations/fork.md` does.
- Done: the KitBot track has a layout file, the lessons that describe AdvantageScope in words have its button, and the
  checks that could not say "back to zero" use `latest`.

### Progress for mentors

- Gap: progress lives in one browser's storage and can be saved to a file by hand.
- Done: a page that reads several saved progress files and shows who is on which lesson. No server and no
  accounts.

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
