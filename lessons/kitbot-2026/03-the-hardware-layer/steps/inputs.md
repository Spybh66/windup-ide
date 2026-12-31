# Inputs: what the hardware reports

Inside the interface is a [small class][inputs]:

```java
@AutoLog
class RollerInputs {
  public double velocityRotationsPerSecond = 0.0;
  public double volts = 0.0;
}
```

It holds everything the roller's hardware can tell the program: [how fast it is turning][speed], and
[what voltage it is getting][volts]. These values are called **inputs**, because they come into the program from
outside.

`@AutoLog` is a note to the logging library. From it, the library writes a class named `RollerInputsAutoLogged`
that can save every one of these values to the log, every loop. You will not see that class in the project. It is
made when the project builds.

A real motor controller also reports how much electric current the motor draws. Add a third input after `volts`:

```java
public double currentAmps = 0.0;
```

Current is measured in amps. A roller that is jammed draws a lot of it, so this is a number worth logging.

```links
inputs: code src/main/java/first/robot/subsystems/fuel/RollerIO.java @AutoLog class RollerInputs {
speed: code src/main/java/first/robot/subsystems/fuel/RollerIO.java public double velocityRotationsPerSecond = 0.0;
volts: code src/main/java/first/robot/subsystems/fuel/RollerIO.java public double volts = 0.0;
```
