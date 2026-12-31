# Gains in amps

Your `runLauncher` works out a voltage 50 times a second. A TalonFX has a computer of its own that can do the same sum
1000 times a second. You give it a speed and the **gains**, the numbers for the sum.

Its sum gives **amps**, not volts. Amps are how hard a motor pushes, so a push of 40 amps is the same push at any
speed and with any battery.

Open `FuelConstants.java`. Select **Add the code for me** to add the imports this lesson needs. Then delete
`LAUNCHER_KV` and `LAUNCHER_KP` with their comments, and write this in their place:

```java
/** The launcher's gains, in amps: 6 for each rotation per second missing, and 0.12 for each one asked for. */
public static final PID LAUNCHER_PID = new PID(6.0, 0.0, 0.0).withV(0.12);
```

The three numbers are kP, kI and kD. You know kP: the correction for each rotation per second that is missing. kI and
kD are two more corrections, which this launcher does not need. `.withV(0.12)` adds a kV, the first guess, as before.

Why is kV so small? A wheel that spins freely needs very little push to stay at its speed. It needed a lot of volts,
because a motor that turns fast needs volts only to keep turning.
