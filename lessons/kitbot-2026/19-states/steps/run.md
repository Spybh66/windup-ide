# Walk through the states

`hold` has to run whenever no other fuel command does. That is a default command, like the one the drive has.

In `RobotContainer.java`, in `configureBindings`, add this above the intake binding:

```java
fuel.setDefaultCommand(fuel.hold());
```

**Safety:** with this line, a real launcher turns on its own, without anybody touching a button. Everyone near the
robot has to know that.

Walk through the states:

1. Select **Simulate**. In the Simulation GUI, make sure input 0 is high.
2. Select **Enable teleop**, then **Use the keyboard as a gamepad**.
3. Click on this text and tap **O**. Wait a second.
4. In the Simulation GUI, set input 0 to low. Wait two seconds.
5. Click on this text again and hold **P** for two seconds.
6. Select **Check**.

The check wants `INTAKING`, then `READY`, then `LAUNCHING`, all after one **Enable teleop**.

To see it in AdvantageScope, drag `RealOutputs/Fuel/State` onto a **Line Graph** tab, into the list for values
that are not numbers. The states show as coloured bars along the graph. Add the launcher speed from the graph
lesson: it settles at 35 in `READY`, and the launch from there takes about 0.8 seconds instead of 1.3.
