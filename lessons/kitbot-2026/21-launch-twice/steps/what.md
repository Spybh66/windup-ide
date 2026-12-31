# Time for a second launch

The autonomous period at the start of a match is long enough for more than one launch. A robot that launches its
starting fuel and then stands still wastes the rest of that time.

The routine in this lesson launches the fuel the robot starts with, drives to pick up more, comes back and
launches again. Every part of it is a command you already have. The work is putting them in order.

```visual command-timeline
description: The routine of this lesson from start to end. It takes about ten seconds in the simulator.
step: Drive, 1, the robot drives to the launching spot and the launcher spins up on the way
step: First launch, 3, the robot launches the fuel it starts with
step: Pick up fuel, 1.5, the robot drives to the fuel with its intake running
step: Drive back, 1.5, the robot returns to the launching spot and the launcher spins up again
step: Second launch, 3, the robot launches the fuel it picked up
```

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
