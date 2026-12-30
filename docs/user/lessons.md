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

## The first track

"Java from zero, on a robot" assumes no programming background. Its twelve lessons go from printing a line to a
robot that drives to a mark and stops on it:

1. Hello, robot
2. Variables: count the loops
3. Objects: spin a motor
4. Input: drive with a stick
5. Decisions: run while a button is held
6. Telemetry: see inside the robot
7. Autonomous: run for two seconds
8. Methods: name a piece of work
9. Arithmetic: drive the robot
10. Classes: put the robot on a field
11. Return values: drive exactly two meters
12. Proportional control: slow down to stop

## Writing lessons

See [the authoring guide](../../lessons/README.md).
