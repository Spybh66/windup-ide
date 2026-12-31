# Read and log in one line

In `periodic`, four lines read the rollers and log them. Two lines do that with the library:

```java
// Each actuator reads its motor and logs everything the motor reports
launcher.periodic();
feeder.periodic();
hopperSensor.updateInputs(hopperInputs);
```

Keep the last two lines you have there, for the hopper and the state. After them, add:

```java
// The library logs speeds in radians per second. These are the numbers the team talks about.
Logger.recordOutput("Fuel/Launcher/VelocityRotationsPerSecond", launcher.getVelocity().in(RotationsPerSecond));
Logger.recordOutput("Fuel/Launcher/Volts", launcher.getAppliedVoltage().in(Volts));
Logger.recordOutput("Fuel/Feeder/VelocityRotationsPerSecond", feeder.getVelocity().in(RotationsPerSecond));
Logger.recordOutput("Fuel/Feeder/Volts", feeder.getAppliedVoltage().in(Volts));
```

`getVelocity()` does not give a `double`. It gives an `AngularVelocity`, a speed that knows its **unit**. To get a plain
number out, you say which unit you want: `.in(RotationsPerSecond)`. So nobody can read radians and think they are turns.
