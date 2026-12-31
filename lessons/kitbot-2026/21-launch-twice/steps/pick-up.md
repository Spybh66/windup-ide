# Pick up fuel on the way

The hopper is empty after the first launch. The robot has to drive to the fuel with its intake running, and its
intake is on the front.

In `launchTwice`, add this under the [`launchSpot` line][spot]:

```java
Pose2d fuelSpot = start.transformBy(new Transform2d(1.0, 1.5, Rotation2d.CCW_90DEG));
```

`fuelSpot` is 1.5 meters to the left of the launching spot, turned a quarter turn to the left, so the front of
the robot points at the fuel. `driveToPose` turns while it drives.

Then add these lines after the first launch, under the `c.await(fuel.launch()...` line:

```java
// Ends when the robot is there or when the hopper is full, whichever comes first
Logger.recordOutput("Auto/Step", "Pick up fuel");
c.awaitAny(DriveCommands.driveToPose(drive, fuelSpot).withTimeout(Seconds.of(4.0)), fuel.intake());
```

This is a **race**: two commands start together, the first to finish wins, and the other is canceled. It can end
either way. In the simulator the hopper sensor stays high, which means not full, so the drive ends the race.

```links
spot: code src/main/java/first/robot/RobotContainer.java Pose2d launchSpot = start
```
