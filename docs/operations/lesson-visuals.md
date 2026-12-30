# Visuals in lessons

A lesson step can hold drawings that the learner can move, play and read. This page is for lesson authors.
[lessons/README.md](../../lessons/README.md) explains the rest of a lesson.

## Format

In the Markdown of a step, write a fenced block that starts with `visual` and a name:

````markdown
```visual field-relative
description: A robot that is turned to the left. One arrow shows where it drives robot-relative, one field-relative.
heading: 90
```
````

- Each line is `name: value`. An option can be left out unless the table says it is needed.
- `description` is always needed. It is shown as the caption and is all that a screen reader or a broken drawing
  leaves, so say what the drawing shows and not only its title.
- A step can hold several visuals. One or two fit the panel.
- `pnpm check-lessons` reports an unknown visual, an unknown option, a value out of range and a missing description, with the line.

Drawings move when the learner presses a button. Only `fuel-path` and `video` start by themselves. Both repeat, both
can be paused, and neither starts by itself when the system asks for less motion. The other drawings then show the end
at once. Every control works with the keyboard.

## Drawings

Angles are in degrees, counterclockwise. 0 points away from the driver.

| Name | Shows | Options |
| --- | --- | --- |
| `field-relative` | Where one stick direction drives a turned robot, robot-relative and field-relative | `heading`: -180 to 180, at the start |
| `proportional-control` | A robot that drives to a target with speed = error * kP. It creeps, stops cleanly or overshoots | `kp`: 0.2 to 6, at the start |
| `x-stance` | A pushed robot with straight wheels and with wheels in an X | `push`: -180 to 180, at the start |
| `command-timeline` | The steps of a command, with a time to play or drag | `step`: needed, 2 to 8 times |

| `live-rollers` | The KitBot's rollers from the side, turning as the running program turns them, with volts and speed | |
| `live-robot` | The robot from above, with its heading and the direction and speed of each wheel | |
| `robot-3d` | A KitBot to turn around. A chosen part says what it does, its port and its line of code | `part`: the part that is chosen at the start |
| `fuel-path` | Fuel on its way through the KitBot, again and again, with the rollers that move it | `show`: `intake`, `launch` or `eject`, at the start |
| `video` | A short video from the lesson's folder, repeated without sound | `file`: needed, such as `media/launch.webm` |

A `step` is a name, its seconds, and what happens, with commas between:

````markdown
```visual command-timeline
description: The launch command. It spins up for one second and then feeds until the button is released.
step: Spin up, 1, the launcher speeds up while the feeder holds the fuel back
step: Feed, 3, the feeder pushes fuel into the launcher
step: Released, 0.5, both rollers stop
```
````

The robot in `proportional-control` is made up. Tell learners to find the kP of their own robot in the simulator.

The two live drawings read the topics the KitBot program logs. They say so when no program runs, and when the program
does not log what they need yet: the rollers come with lesson 04. A drawn roller turns slower than the real one, whose
number stands below. Give a step with a live drawing a `simulate` button.

The parts of `robot-3d` are `launcher`, `intake`, `feeder`, `launcher-motor`, `feeder-motor`, `hopper`, `frame`, `gyro`,
and for each of `front-left`, `front-right`, `back-left` and `back-right` a `-wheel`, `-drive-motor`, `-steer-motor` and
`-encoder`. Ports and lines come from the learner's own project, so a part can say that its port is not in the code yet.
The model is a simplified one of boxes and cylinders, and says so.

## Videos

Put a `.webm` or `.mp4` file in a `media` folder in the lesson's folder. `pnpm check-lessons` reports a file that is
missing, one that no step shows and one over 3 MB. Keep a video short, with a few seconds of one thing. A GIF
cannot be paused, so it is not allowed. Convert it, for example with `ffmpeg -i in.gif -an -vf scale=640:-2 out.webm`.
Use only videos that the team made or may publish. A video is never the only place that tells something: the text and
the description have to say it too.

## Lessons that could use them

| Visual | Lesson of the KitBot track |
| --- | --- |
| `field-relative` | 08 Field-relative driving |
| `command-timeline` | 09 A command with steps |
| `proportional-control` | 12 Slow down to stop |
| `x-stance` | 13 Hold your ground |
| `fuel-path` | 01 Meet the KitBot, 04 A mechanism and its first command (`show: intake`), 05 Bind a button (`show: eject`), 09 A command with steps (`show: launch`) |
| `video` | 01 Meet the KitBot, 14 Real motors, when the team has filmed its robot |
| `robot-3d` | 01 Meet the KitBot, 02 Constants and ports (`part: launcher-motor`), 14 Real motors (`part: launcher-motor`) |
| `live-rollers` | 04 A mechanism and its first command, 05 Bind a button, 09 A command with steps |
| `live-robot` | 06 Drive with sticks, 07 See it on the field, 08 Field-relative driving, 13 Hold your ground |
