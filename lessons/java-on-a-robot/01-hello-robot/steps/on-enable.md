# Say something when the driver takes over

A robot that is turned on is not allowed to move yet. It is **disabled** until someone enables it. In a match the
robot is enabled twice: first for **autonomous**, where it drives itself, then for **teleop**, where the drivers
take over.

`Robot.java` has a block for the moment teleop starts:

```java
public void teleopStart() {}
```

The block is empty: there is nothing between `{` and `}`. Put a print inside it:

```java
public void teleopStart() { System.out.println("Driver in control"); }
```

Simulate again. This time nothing new is printed at first, because the robot starts disabled. To enable the
robot, press F1 and run `WPILib: Driver Station: Enable Teleop`, or select the Driver Station item in the status bar
at the bottom of the page. Then select **Check**.
