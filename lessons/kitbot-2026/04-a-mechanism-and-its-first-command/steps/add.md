# The Fuel mechanism

Select both **Add the file for me** buttons. Two files join `RollerIO.java` in the `fuel` folder.

`FuelConstants.java` holds the fuel mechanism's numbers: how many volts each roller gets for each job. At the
bottom is a [method named `get`][get] that builds the mechanism. A later lesson comes back to it.

`Fuel.java` is the mechanism. Read it from the top:

- [`public class Fuel implements Mechanism`][class] says this class keeps the promises of a mechanism.
- [`launcher`][launcher] and [`feeder`][feeder] are its two rollers. Each is a `RollerIO`, so each can be a
  simulated roller or a real one.
- [`public Fuel(RollerIO launcher, RollerIO feeder)`][constructor] is the **constructor**: the block that runs when
  a `Fuel` object is made with `new`. The two rollers are handed in as parameters.
- [`periodic`][periodic] runs every loop. It reads both rollers' inputs and logs them.
- [`stop`][stop] sets both rollers to 0 volts.

`stop` and `periodic` are marked `private`. Only code inside `Fuel` can call them. The rest of the program will
work with the fuel mechanism through commands and nothing else.

```links
get: code src/main/java/first/robot/subsystems/fuel/FuelConstants.java public static Fuel get()
class: code src/main/java/first/robot/subsystems/fuel/Fuel.java public class Fuel implements Mechanism
launcher: code src/main/java/first/robot/subsystems/fuel/Fuel.java private final RollerIO launcher;
feeder: code src/main/java/first/robot/subsystems/fuel/Fuel.java private final RollerIO feeder;
constructor: code src/main/java/first/robot/subsystems/fuel/Fuel.java public Fuel(RollerIO launcher, RollerIO feeder)
periodic: code src/main/java/first/robot/subsystems/fuel/Fuel.java private void periodic()
stop: code src/main/java/first/robot/subsystems/fuel/Fuel.java private void stop()
```
