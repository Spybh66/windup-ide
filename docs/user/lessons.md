# Lessons

Lessons teach Java and robot programming inside the IDE. A lesson is a list of steps in a side panel. Each step
explains one idea, asks for a small change to the robot project, and checks the result by reading the code,
building it, or watching the simulated robot.

## Starting

Select **Lessons** in the status bar, or run **WPILib: Open Lesson** from the command palette. The list shows each
lesson of a track as not started, started or finished. A link of the form `?lesson=<id>` opens one lesson
directly, which is handy for a class.

A lesson works on a robot project. With none open, the lesson offers to create one from the template it needs.

The lessons of a track build on one project: lesson 4 changes the code lesson 3 left. To begin at a later lesson,
or to get back to a known state, select **Start with this lesson's code** on the lesson's first step. It replaces
the files the lesson works on and keeps your own copies in the project's `lesson-backup` folder (a second copy of a file gets a number, so the first
is never written over). In a folder that is
not a robot project yet, such as the empty one a first visit opens, it also adds the files of a new Java project
(`gradlew`, `.wpilib` and the rest), so the code builds. A project with no team number gets 3467, so Simulate does
not stop to ask for one.

## Working through a step

- Buttons under the text do the routine parts: show the file, add a file, start the simulation, enable the
  robot, turn on keyboard driving.
- **Check** runs the step's checks and lists each one as passed or not yet. A step is done when all pass.
- **Hint** shows the next hint. Hints get more direct, and the last one usually gives the line to type.
- After a check has failed, **Compare with the finished code** opens your file beside the lesson's answer.
- **Next** opens once the step is done. A step with no checks is done as soon as it is read. **Back** returns to an
  earlier step.

Checks that watch the robot need the simulation running, and most need the robot enabled. The step says so, and a
check that could not look says what to start.

## Progress

Progress is kept in this browser, per lesson. It is not tied to an account, and clearing the site's data removes
it. On the lesson list, **Save progress to a file** writes it out and **Load progress from a file** reads it back,
on this computer or another one.

The file holds progress only. Your code lives in the project: push it to a Git host or download the project to
move it.

## The tracks

"Java from zero, on a robot" assumes no programming background. Its thirteen lessons teach the Java that the
KitBot track builds on, one small idea at a time. They work on a project made from the **Timed Robot** template and
need no motors, controllers or extra libraries: every result is a line the robot program prints in the terminal.

1. Hello, robot
2. Variables: count the loops
3. Decisions: is the battery low?
4. Methods: name a piece of work
5. Return values: get an answer back
6. Loops: do it again
7. Classes: describe a battery
8. Objects: make one with new
9. Constants: name your numbers
10. Packages: sort files into folders
11. Interfaces: one promise, two classes
12. Switch: pick one of several
13. Lambdas: hand over code to run later

"Program the 2026 KitBot" follows it. Its twenty-four lessons build the program for a 2026 KitBot that sits on a swerve
drive, laid out the way a competition team lays out its code: a class for each mechanism, Commands v3, a hardware
layer with a simulated version, and AdvantageKit logging. It works on a project made from the **Command v3 Robot**
template.

The swerve drive code is handed out. It comes from the team's W8-Library, and a team reuses it every year, so the
lessons do not have the learner write or change it. The learner writes the commands that drive it, the controller
bindings, the logging, the autonomous routines and the whole fuel mechanism.

1. Meet the swerve KitBot
2. Constants: give every number a name
3. Interfaces: the hardware layer
4. Commands: a mechanism and its first command
5. Triggers: bind a button
6. Lambdas: drive with the sticks
7. Logging: see the robot on the field
8. Field-relative: forward for the driver
9. Sequences: a command with steps
10. Autonomous: a routine with no driver
11. Targets: drive to a place
12. Proportional control: slow down to stop
13. X stance: hold your ground
14. Parallel: two jobs at once
15. Closed loop: hold a launcher speed
16. Tunable numbers: change it while it runs
17. Data: read a graph
18. Sensors: stop when the hopper is full
19. States: know what the robot is doing
20. Aiming: face the goal while you drive
21. Autonomous: launch, pick up, launch again
22. Autonomous: choose a routine before the match
23. Logs: look at a run after it is over
24. Real motors: from the simulator to the robot

The first KitBot lesson starts by selecting **Start with this lesson's code**, which swaps the template's example
robot for the start of the KitBot program and adds the drive code and three libraries to the project: Commands v3,
AdvantageKit and Phoenix 6. The first build after that downloads them, so it needs a connection.

The KitBot lessons drive with one controller. The left stick moves the robot forward, back and sideways, and the
right stick turns it. The left bumper runs the intake, the right bumper launches, the bottom face button ejects,
and the right face button locks the wheels. The left face button turns the robot to face the goal, and the top one
locks the wheels and launches. With keyboard driving on, those are W, A, S and D, the left and right arrow keys, O,
P, J, K, U and I. From the sensor lesson on, one press of the left bumper starts the intake.

Three lessons change a number on the running robot, under `Tunables`. The sensor lessons use the DIO window of the
Simulation GUI, where the learner sets the hopper sensor by hand.

The last lesson adds the class a fuel roller on a Kraken X60 motor would use, and reads where the drive code keeps
the numbers of a real robot. Classes for real hardware build in the browser and run only on a real robot: the
simulator keeps using the simulated hardware.

"Use Git with your team" fits in at any point, since it needs no Java. You type real git commands in the terminal of a
practice project. It needs a browser that lets the page store files, which a private window may not.

1. Commits: save your work
2. Branches: try an idea safely
3. Conflicts: two changes to one line
4. GitHub: share with your team

The last one needs a GitHub account to do the steps. It can also be read without one.

"Read and write competition code" follows the KitBot track and goes on with its finished program. The first lesson reads
code of the team's 2026 competition robot. The others give the KitBot what that robot has: motors from the team's library,
one button that aims and launches, and a launcher speed for every distance.

1. Follow a button through a competition robot
2. Actuators: build on the team library
3. Fork and priority: one button for a shot
4. Records, lists and Optional: Java for team code
5. Shot tables: launch from anywhere

"Find the bug" has six small robot programs that build and do not work. Each lesson starts with what the driver says is
wrong. You see it happen in the simulator, look for evidence in the terminal, the logged values or the Robot Map, and fix
it. **Start with this lesson's code** loads the program with the bug, so use a separate project made from the **Timed
Robot** template. The lessons do not depend on each other. They need the Java track up to its lesson on objects.

1. The program stops: read a crash
2. The intake never stops: what about the other case?
3. The stick does nothing: when does a line run?
4. Only one button works: the last line wins
5. The robot freezes: a loop that never ends
6. The wrong motor turns: when the log looks right

## Writing lessons

See [the authoring guide](../../lessons/README.md).
