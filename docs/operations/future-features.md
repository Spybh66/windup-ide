# Future features

Features that are wanted and not built. Each entry says what the gap is, where the code is, and what done looks
like, so a session can pick one up without the history. Nothing here is started unless the entry says so.

Read `docs/operations/fork.md` first for how this fork is laid out, and `lessons/README.md` for the lesson format.
Work goes on a branch stacked on the newest open pull request of `Spybh66/windup-ide`. Pull requests target the
fork, never upstream. Commits follow Conventional Commits. `pnpm lint`, `pnpm check-lessons`, the learn tests and
`tsc --noEmit` must pass.

## Suggested first

The lessons that use the newer checks and buttons, with the fuel buttons moved to an operator gamepad. Everything they
need is built.

## Lesson panel

### Lessons that use the newer checks and buttons

- Gap: no lesson has a `question` or `junit` check, a `layout` or `fuel` button, or an `nt` check with `field`, `latest`
  or `forSeconds`. The fuel mechanism is on the driver's gamepad, and the operator's keys play gamepad 1.
  `lessons/README.md` does not describe them. `docs/operations/fork.md` does.
- Done: the KitBot track has a layout file, the lessons that describe AdvantageScope in words have its button, and the
  checks that could not say "back to zero" use `latest`.

### Lessons that use the visuals

- Gap: no lesson holds a visual, a video or a word that points at code. [lesson-visuals.md](lesson-visuals.md) has the
  format and the lessons that could use each one. `lessons/README.md` does not mention them yet.

### A real 3D model

- Gap: `robot-3d` draws a KitBot of boxes and cylinders. Only the wheels stand where the lessons' code puts them.
- Idea: load a model exported from CAD, with a mesh for each part name in `KITBOT_PARTS`. The licence of the published
  KitBot CAD has to allow it, and the file has to stay small enough for a school network.

### Progress for mentors

- Gap: progress lives in one browser's storage and can be saved to a file by hand.
- Done: a page that reads several saved progress files and shows who is on which lesson. No server and no
  accounts.

### Predict, then run

- Gap: a step can ask a question, and nothing compares the learner's guess with what the robot then does.
- Done: a check that asks for a number, such as how far the robot will go in two seconds, and shows it beside the
  measured one.

### Find the bug

- Gap: every lesson adds code. None hands over a program with a fault, which is most of what a team does in April.
- Done: a lesson type whose starting code has one planted fault, with checks on what the robot does and hints that
  teach where to look: the terminal, the logged values, then the code.

### Checkpoints the learner can return to

- Gap: going back means the `lesson-backup` folder, by hand.
- Done: the panel keeps a copy of the lesson's files as each step is passed, and offers to go back to one.

## Simulator and Driver Station

### A simulated gyro for the swerve drive

- Gap: the handed-out drive is built with an empty gyro in simulation, so `Drive/Gyro` logs nothing and heading comes
  from the wheels alone.
- Measured in the finished KitBot program: the heading stays the same to a hundredth of a degree while driving forward
  and sideways, also after a turn. A gyro that adds up the turn rate the wheels report would agree with them always, so
  it would add a log entry and no better heading.
- Where: `DriveConstants.get()` and `frc/lib/io/gyro` in the handed-out files. Their source is the team's W8-Library,
  so the change belongs there first.
- Done: wheels that slip in simulation and a gyro that does not, so a lesson can show why a robot has one.

### The robot against the field

- Gap: the simulated robot drives through walls and hubs. Fuel (`apps/ide/src/fieldfuel`) is pushed by the robot and
  pieces pass through each other.
- Done: the robot stops at what it hits. This needs the drive simulation to take a position from outside.

### Record a drive and play it again

- Gap: tuning means driving by hand, a little differently each time.
- Done: the Driver Station records the gamepads and the mode with their times, and plays them back, so two versions of
  the code meet the same input. The state to send is already in one place (`sendGamepads` in
  `apps/ide/src/driverstation/index.ts`).

### Faults on purpose

- Gap: nothing ever breaks in simulation.
- Done: Driver Station switches for a weak battery, a motor that does not answer and a lost gamepad, for the lessons on
  alerts and fault checking.

### A score and a match summary

- Gap: a practice match ends with nothing to look at. The fuel in each hub is counted.
- Done: after a practice match the panel shows fuel scored in autonomous and teleop, the lowest battery voltage and
  the brownouts, and keeps the best of the day.

### Brownouts the robot feels

- Gap: the panel marks a brownout and the robot program is not told: `HALImpl.getBrownedOut()` always gives false.
- Done: the shim follows the voltage with the program's own limits and turns outputs off, as a Systemcore does.

## Editor

### Projects from a link in a class

- Gap: a link that holds a project (`apps/ide/src/frc/projectLink.ts`) is long, 82,000 characters for the finished
  KitBot program.
- Done: a link that holds only what differs from a lesson's code, which is short enough for a chat message, so a
  student can send a mentor the step they are stuck on.

### Tests from the editor

- Gap: a lesson lists the result of each unit test. Outside lessons the results are lines in the terminal.
- Done: the Testing view shows them, with a run button beside each test. `parseTestResults` in `packages/learn` reads
  the results.

### More that the source tells

- Gap: the Robot Map (`apps/ide/src/robotmap`) knows the buttons and the constants, and does little with them.
- Done, each on its own: a drawing of the gamepad with what each button does, to print for the drive team. Units beside
  plain numbers, with a warning for degrees where radians are expected. New mechanisms and hardware layers from a
  template in the team's style.

### Slow loops in commands v3

- Gap: a slow loop is pinned to a subsystem or command for commands v2. With commands v3 or AdvantageKit the program
  prints only `robotPeriodic()` (`apps/ide/src/runhelp`).
- Done: the slowest command or mechanism there too. It needs times from the scheduler, or a look at what the main
  thread is doing while a loop runs long.

### Tuning beyond numbers

- Gap: the Tuning panel shows numbers. A tunable that is true or false or a choice is changed in AdvantageScope, and a
  gain that the code leaves out, such as a missing `withKI`, has no place to be saved to.
- Done: a checkbox and a list for those, and saving a left out gain adds it to the line that sets the others.

## Team use

- Rename the product. The page still says "FRC Dev WASM".
- A landing page with the team's tracks, colours and this season's robot model.
- Deploy to a real robot from the browser. Whether this is possible is not known.
- A match checklist: a page that builds the code, runs its tests and lists what is still set for simulation or another
  robot, before the code goes on the real one.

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
