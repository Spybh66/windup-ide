# Build the mechanism

`Fuel` lives in the package `first.robot.subsystems.fuel`. `RobotContainer` lives in `first.robot`. A file has to
**import** a class from another package before it can use the class's short name.

In `RobotContainer.java`, three lines near the top already import the drive code. Add these two above them:

```java
import first.robot.subsystems.fuel.Fuel;
import first.robot.subsystems.fuel.FuelConstants;
```

Then add this line inside the class, under the [`drive` line][drive]:

```java
private final Fuel fuel = FuelConstants.get();
```

`FuelConstants.get()` makes the `Fuel` object, the way `DriveConstants.get()` on the line above makes the drive.
In the simulator it hands the mechanism two simulated rollers. The last lesson of this track shows how the same
method picks real motors on a real robot.

`private final Fuel fuel` is a variable that belongs to the `RobotContainer` object. `private` keeps it to this
class. `final` means it will always hold this one `Fuel` object.

```links
drive: code src/main/java/first/robot/RobotContainer.java private final Drive drive = DriveConstants.get();
```
