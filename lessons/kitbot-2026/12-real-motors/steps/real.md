# Choose the real drive

One line is left. In `DriveConstants.java`, replace the comment and the `case REAL` line in `get` with:

```java
case REAL -> new Drive(new DriveIOTalonFX());
```

`Drive.java` does not change. Its odometry, its arcade command and its proportional loop work from the inputs,
and they cannot tell which class filled them in.

Select **Check**. Then, if you like, select **Simulate** and drive. Nothing is different: the mode is `SIM` here,
so the program builds the Sim classes and never makes a TalonFX object.

The two TalonFX classes build in this IDE. They run only when the program is on a real robot. Before real
motors are powered, check the CAN IDs, the inverted sides and the current limits with a mentor, with the wheels
off the ground. Code that is safe in a simulator can break a mechanism or hurt someone on a real robot.
