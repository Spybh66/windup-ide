# What is on the robot

The 2026 game is played with balls called **fuel**. The KitBot picks fuel up off the floor, holds it, and throws
it into a goal.

Two parts of the robot do the work:

- The **drive** moves the robot around the field.
- The **fuel mechanism** has two rollers. The [launcher roller][launcher] spins to throw fuel, and the same motor
  turns the [intake rollers][intake] that pull fuel in off the floor. The [feeder roller][feeder] sits between them.
  Turning one way it carries fuel up into the hopper. Turning the other way it pushes fuel into the launcher.

The [**hopper**][hopper] is the open box on top where fuel waits. The KitBot has no climber.

Point at an underlined word to mark that part in the drawings.

```visual robot-3d
description: The 2026 KitBot as a model you can turn around. The launcher roller is marked. Choose another part to read what it does.
part: launcher
```

The second drawing shows the way the fuel takes:

```visual fuel-path
description: The fuel mechanism from the side. Fuel comes in off the floor and goes up into the hopper. Choose Launch or Eject to see how the feeder sends it another way.
show: intake
```

A part of a robot that works as one unit is called a **mechanism**. Your program has two: the drive and the fuel
mechanism.

```links
launcher: part launcher
intake: part intake
feeder: part feeder
hopper: part hopper
```
