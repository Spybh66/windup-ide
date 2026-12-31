# A simulated roller

An interface cannot do anything by itself. A class that keeps its promises is said to **implement** it.

Select **Add the file for me**. `RollerIOSim.java` opens:

```java
public class RollerIOSim implements RollerIO {
```

This class is a roller that exists only as arithmetic. It holds a [`FlywheelSim` object][flywheel], from the robot
library, which works out how fast a wheel would spin for a given voltage.

Find `@Override` above its two methods. It marks a method that keeps a promise of the interface.

Near the top are lines that start with `import`. A class in another package has to be imported before its short
name can be used. [`import first.robot.Constants;`][import] lets this file write `Constants`.

The simulated roller does not fill in the input you added. In `updateInputs`, after the
[line that sets `inputs.volts`][volts], add:

```java
inputs.currentAmps = sim.getMotorCurrent();
```

Later, a second class will implement `RollerIO` for a real motor. The mechanism will not be able to tell the two
apart, and it will not need to.

```links
flywheel: code src/main/java/first/robot/subsystems/fuel/RollerIOSim.java private final FlywheelSim sim;
import: code src/main/java/first/robot/subsystems/fuel/RollerIOSim.java import first.robot.Constants;
volts: code src/main/java/first/robot/subsystems/fuel/RollerIOSim.java inputs.volts = volts;
```
