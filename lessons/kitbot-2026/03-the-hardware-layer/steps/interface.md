# An interface: a list of promises

Select **Add the file for me**. `RollerIO.java` opens. It is in a new folder, `subsystems/fuel`, which will hold
everything about the fuel mechanism.

```java
public interface RollerIO {
```

An **interface** is like a class, except that it describes what something can do without saying how. It is a list
of promises. `RollerIO` makes two:

```java
default void updateInputs(RollerInputs inputs) {}

default void setVolts(double volts) {}
```

- [`setVolts`][volts] sends a voltage to the motor.
- [`updateInputs`][update] reads what the motor is doing.

The names in the round brackets are **parameters**: values handed to the method when it is called.
`setVolts(10.0)` calls the method with `volts` set to 10.

The KitBot has two rollers, the launcher and the feeder. Each one will get a `RollerIO` of its own. "IO" is short
for input and output.

Look at the [first line of the file][package]:

```java
package first.robot.subsystems.fuel;
```

A **package** is the folder a class lives in, written with dots. Every Java file starts by naming its package.

```links
volts: code src/main/java/first/robot/subsystems/fuel/RollerIO.java default void setVolts(double volts) {}
update: code src/main/java/first/robot/subsystems/fuel/RollerIO.java default void updateInputs(RollerInputs inputs) {}
package: code src/main/java/first/robot/subsystems/fuel/RollerIO.java package first.robot.subsystems.fuel;
```
