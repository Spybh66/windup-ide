# One press is enough

The intake ends by itself when the hopper is full, so nobody has to hold the button down.

`toggleOnTrue` starts a command at one press of the button and cancels it at the next press.

In `RobotContainer.java`, change the [left bumper's binding][binding] to:

```java
// One press starts the intake. It stops by itself when the hopper is full, or at a second press.
driver.leftBumper().toggleOnTrue(fuel.intake());
```

Then try it:

1. Select **Simulate**. In the Simulation GUI, set input 0 to high if it is not.
2. Select **Enable teleop**, then **Use the keyboard as a gamepad**.
3. Click on this text and tap **O** once. The rollers run.
4. In the Simulation GUI, set input 0 to low. The rollers stop.
5. Select **Check**.

```visual live-rollers
description: The rollers of the running program from the side, with their volts and speeds. They turn after one tap of O and stop when input 0 goes low.
```

Then set input 0 to high, click on this text again, and tap **O** twice. The first tap starts the intake and the
second cancels it. After clicking in the Simulation GUI, the keys do not reach the robot until you click here.

If the rollers never run, look at input 0. If it is still low, the intake ends the moment it starts.

```links
binding: code src/main/java/first/robot/RobotContainer.java driver.leftBumper().
```
