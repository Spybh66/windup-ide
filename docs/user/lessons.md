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
the files the lesson works on and keeps your own copies in the project's `lesson-backup` folder.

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

"Program the 2026 KitBot" follows it. Its twelve lessons build the whole program for the 2026 KitBot, laid out the
way a competition team lays out its code: a class for each mechanism, Commands v3, a hardware layer with a
simulated version, and AdvantageKit logging. It works on a project made from the **Command v3 Robot** template.

1. Meet the 2026 KitBot
2. Constants: give every number a name
3. Interfaces: the hardware layer
4. Commands: a mechanism and its first command
5. Triggers: bind a button
6. Lambdas: drive with the sticks
7. Logging: see the robot on the field
8. Sequences: a command with steps
9. Autonomous: a routine with no driver
10. Return values: drive a set distance
11. Proportional control: slow down to stop
12. Real motors: from the simulator to the robot

The first KitBot lesson starts by selecting **Start with this lesson's code**, which swaps the template's example
robot for the start of the KitBot program and adds the AdvantageKit library to the project. The first build after
that downloads AdvantageKit, so it needs a connection.

The KitBot lessons drive with one controller: the left stick and the right stick drive, the left bumper runs the
intake, the right bumper launches, and the bottom face button ejects. With keyboard driving on, those are W and S,
the arrow keys, O, P and J.

The last lesson adds the classes a KitBot refitted with Kraken X60 motors would use, and the Phoenix 6 vendor
library they need. Its first build downloads Phoenix 6, so it needs a connection. Those classes build in the
browser and run only on a real robot: the simulator keeps using the simulated hardware.

## Writing lessons

See [the authoring guide](../../lessons/README.md).
