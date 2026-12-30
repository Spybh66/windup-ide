# The two lines you have skipped

`Robot.java` is open. Two kinds of line near its top have been there since the first lesson.

```java
package first.robot;
```

The `package` line says which package this file's class is in. Every Java file starts with one. The name is the
path of the file's folder, with dots where the path has slashes: `Robot.java` is in the folder `first/robot`, so
its package is `first.robot`.

The full name of your robot class is `first.robot.Robot`. Inside its own package, the short name `Robot` is enough.
That is why `Robot.java` could use `Battery` and `Constants` without any extra line: all three are in
`first.robot`.

```java
import org.wpilib.framework.TimedRobot;
```

An `import` line names a class from another package, so that this file may use its short name. `TimedRobot` is part
of the robot library, in the package `org.wpilib.framework`. Without this line, the file would have to write
`org.wpilib.framework.TimedRobot` in full each time.

There is nothing to type in this step. Select **Next**.
