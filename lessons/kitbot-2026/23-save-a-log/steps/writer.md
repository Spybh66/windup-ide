# Save it in a file

The logger sends what you log to its **data receivers**, the parts that take the values somewhere. It can have
several. The one you have sends them to AdvantageScope. You add one that writes them down.

In `Robot.java`, add this import under the `NT4Publisher` one:

```java
import org.littletonrobotics.junction.wpilog.WPILOGWriter;
```

In the constructor, add these lines under the [`NT4Publisher` line][publisher], above [`Logger.start();`][start]:

```java
// Saves everything that is logged in a file: in the folder logs in the simulator, on a USB stick on a robot
Logger.addDataReceiver(new WPILOGWriter());
```

A receiver has to be added before the logger starts. Below `Logger.start();` is too late.

```links
publisher: code src/main/java/first/robot/Robot.java Logger.addDataReceiver(new NT4Publisher());
start: code src/main/java/first/robot/Robot.java Logger.start();
```
