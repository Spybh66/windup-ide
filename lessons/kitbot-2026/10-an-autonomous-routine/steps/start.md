# Start it when autonomous starts

The routine exists. Nothing starts it. That is the job of `Robot`, which is told when each part of the match
begins.

In `Robot.java`, add an import just above the `Scheduler` one:

```java
import org.wpilib.command3.Command;
```

Add a variable under the `container` line:

```java
private Command auto;
```

Then add these two methods at the end of the class, before the last `}`:

```java
@Override
public void autonomousStart() {
  auto = container.getAutonomousCommand();
  Scheduler.getDefault().schedule(auto);
}

@Override
public void autonomousEnd() {
  if (auto != null) {
    Scheduler.getDefault().cancel(auto);
  }
}
```

The robot library calls `autonomousStart` once when autonomous begins. It builds the routine, keeps it in `auto`,
and asks the scheduler to run it.

`autonomousEnd` is called once when autonomous is over. It cancels the routine, in case it has not finished.

`auto != null` asks "does this variable hold an object?". A variable for an object holds `null`, which means
nothing, until something is put in it. `!=` means "is not equal to".

Try it. Select **Simulate**, then **Enable autonomous**, and keep your hands off the keys. Wait about seven
seconds, then select **Check**.

The check reads the `XMeters` you logged: the robot should end more than a meter down the field. Select
**Simulate** again before each try, so the robot starts from x 0.

The drawing shows the robot of the running program from above. Its x is the same number, and it stops growing
when the drive ends. The [line that logs `XMeters`][x] shows the newest value at its end while a simulation runs.

```visual live-robot
description: The robot of your running program from above, with its place on the field, its heading, and the direction and speed of each wheel.
```

To see the routine on the field, use AdvantageScope as in the lesson on logging. The **3D Field** tab with
`EstimatedPose` shows the robot drive forward and stop. In a **Line Graph** tab, put `XMeters` from the folder
`RealOutputs`, then `Drive`, and `Volts` from `Fuel`, then `Launcher`. The x line climbs and goes flat, and then
the launcher line jumps up. That is the first step ending and the second one starting.

```links
x: code src/main/java/first/robot/Robot.java Logger.recordOutput("Drive/XMeters", pose.getX());
```
