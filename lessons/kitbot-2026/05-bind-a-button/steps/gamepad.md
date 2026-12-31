# Add the driver's controller

The robot library has a class for a game controller whose buttons can be bound to commands. It is named
`CommandGamepad`.

Add its import just above the `Pose2d` one:

```java
import org.wpilib.command3.button.CommandGamepad;
```

Then add this line under the [`fuel` line][fuel]:

```java
private final CommandGamepad driver = new CommandGamepad(Constants.DRIVER_PORT);
```

`new CommandGamepad(...)` makes the object. The value in the brackets is the port the controller is plugged into,
and it comes from the constant you wrote two lessons ago.

`Constants` needs no import here. It is in the same package as `RobotContainer`.

```links
fuel: code src/main/java/first/robot/RobotContainer.java private final Fuel fuel = FuelConstants.get();
```
