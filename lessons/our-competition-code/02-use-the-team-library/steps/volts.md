# Volts with a unit

Values you send have a unit too. In `Fuel.java`, every `setVolts` becomes `runVoltage`, and every number of volts goes
into `Volts.of(...)`. For example, in `stop`:

```java
launcher.runVoltage(Volts.of(0.0));
feeder.runVoltage(Volts.of(0.0));
```

And in `intake`:

```java
launcher.runVoltage(Volts.of(FuelConstants.INTAKE_LAUNCHER_VOLTS));
feeder.runVoltage(Volts.of(FuelConstants.INTAKE_FEEDER_VOLTS));
```

Do the same in `eject`, `spinUp` and `launch`. Leave `runLauncher` for the next step.

To find them all, hold **Ctrl** and press **F**, then type `setVolts`.
