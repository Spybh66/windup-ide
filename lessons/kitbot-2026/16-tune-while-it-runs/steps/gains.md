# The other two numbers

kV and kP are **gains**: numbers that set how strongly the controller reacts. You find good ones by trying, so
make them tunable too.

In `FuelConstants.java`, replace `LAUNCHER_KV` and `LAUNCHER_KP` with these:

```java
/** Volts for each rotation per second: 12 volts turn this motor at about 89, and 12 / 89 is 0.135. */
public static final LoggedTunableNumber LAUNCHER_KV = new LoggedTunableNumber("Launcher/KV", 0.135);

/** Extra volts for each rotation per second the launcher is too slow. */
public static final LoggedTunableNumber LAUNCHER_KP = new LoggedTunableNumber("Launcher/KP", 0.05);
```

In `runLauncher` in `Fuel.java`, ask for both values:

```java
double volts = target * FuelConstants.LAUNCHER_KV.get() + error * FuelConstants.LAUNCHER_KP.get();
```

The tolerance stays a plain constant, because nobody tunes it.

Select **Check**.
