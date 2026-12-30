# Use it in the routine

In `RobotContainer.java`, find the first step of `getAutonomousCommand`:

```java
c.await(drive.arcade(() -> 0.5, () -> 0.0).withTimeout(Seconds.of(1.0)));
```

Replace it with:

```java
c.await(drive.driveDistance(1.0));
```

It needs no timeout, because `driveDistance` ends when the robot gets there.

Select **Simulate**, then **Enable autonomous**. Wait for the launcher to finish, then select **Check**.

Then look at how far the robot went. Find `DistanceMeters` in the folder `RealOutputs`, then `Drive`, in
AdvantageScope or in the NetworkTables list of the Simulation GUI.

It is more than 1. The command cut the power at 1 meter, and the robot was still moving. A rolling robot takes
some distance to stop. Going past the target is called **overshoot**.
