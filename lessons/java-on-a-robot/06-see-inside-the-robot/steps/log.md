# Log a value

Add this line with the other `import` lines:

```java
import org.wpilib.telemetry.Telemetry;
```

Then add one line at the end of `teleopPeriodic`, after the `if` and `else`:

```java
Telemetry.log("Intake/Running", pressed);
```

`Telemetry.log` takes two values: a **name** and the **value** to report.

The slash in the name makes a folder, the same way a file path does. `Intake/Running` is a value called `Running`
in a group called `Intake`. A real robot reports hundreds of values, and groups keep them findable.

Notice there is no `new` here. `Telemetry.log` is called on the class itself, not on an object you made. Methods
like that are called **static**. `System.out.println` is one too.
