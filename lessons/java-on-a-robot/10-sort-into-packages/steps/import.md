# Import the class

`Robot` is in the package `first.robot`. [The sensor class][sensor] is now in `first.robot.sensors`. That is another package,
so the short name no longer works by itself.

Open `Robot.java`. Add this line above [the other `import` lines][imports]:

```java
import first.robot.sensors.PretendDistanceSensor;
```

Read it as: "when this file says `PretendDistanceSensor`, it means the one in `first.robot.sensors`".

The class could be imported only because it is `public`, and its method could be called only because the method is
`public`. Until now `public` made no visible difference, since all your classes were in one package. Across
packages it decides what can be used at all.

`Battery` could be sorted into a package the same way. Leave it where it is for now.

Select **Check**. The project builds again.

```links
imports: code src/main/java/first/robot/Robot.java import org.wpilib.framework.TimedRobot;
sensor: code src/main/java/first/robot/Robot.java PretendDistanceSensor sensor =
```
