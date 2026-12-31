# Choose another

The point of the dial is to change what the robot does without building. Select **Simulate**, and before you
enable, set the choice to 2: in the Driver Station panel, under Tunable numbers, type 2 in the box for
`Auto/Choice` and press Enter.

Then select **Enable autonomous**, wait about six seconds, and select **Check**.

The order matters. `autonomousStart` [calls `getAutonomousCommand`][call], so the choice counts at that moment. A change
made later does nothing until the next time autonomous starts.

A number typed on the dashboard lasts until the program restarts. If you select **Simulate** after choosing, the
number goes back to 1.

After that, try 3, and then 7. Each time, disable the robot, change the number, and enable autonomous again.
With 3 the robot does nothing. With 7 it runs the `default` routine.

```links
call: code src/main/java/first/robot/Robot.java auto = container.getAutonomousCommand();
```
