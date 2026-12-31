# Say something when the driver takes over

A robot that is turned on is not allowed to move yet. It is **disabled** until someone enables it. In a match the
robot is enabled twice: first for **autonomous**, where it drives itself, then for **teleop**, where the drivers
take over.

`Robot.java` has [a block for the moment teleop starts][teleop]:

```java
public void teleopStart() {}
```

The block is empty: there is nothing between `{` and `}`. Put a print inside it:

```java
public void teleopStart() { System.out.println("Driver in control"); }
```

Simulate again. This time nothing new is printed at first, because the robot starts disabled. Select
**Enable teleop** below to enable the robot, then select **Check**. The status bar at the bottom of the page shows
whether the robot is enabled.

```links
teleop: code src/main/java/first/robot/Robot.java public void teleopStart()
```
