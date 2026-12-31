# A robot that can see its fuel

The driver holds **O** to take in fuel and guesses when the hopper is full. Guess early and you leave fuel on the
floor. Guess late and the rollers push against fuel that has nowhere to go.

A **sensor** is a part that tells the code something about the world, and one can tell when the hopper is full.
The one in this lesson is a **beam break**: a light on one side of the hopper and an eye on the other. When fuel
piles up between them, it blocks the light.

The KitBot does not come with this sensor. Teams add one.

```visual robot-3d
description: The KitBot with its hopper marked, the open box where fuel waits. The sensor goes at the top of the hopper. The drawing does not show the sensor.
part: hopper
```

In this lesson you connect the sensor to the fuel mechanism, play the part of the fuel in the simulator, and make
the intake stop by itself.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
