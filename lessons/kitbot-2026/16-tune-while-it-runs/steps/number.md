# Make the speed tunable

The speed is the number you are most likely to change at a practice field, so start with it.

In `FuelConstants.java`, add this import under the other `import` lines:

```java
import frc.lib.util.LoggedTunableNumber;
```

Then replace `LAUNCHER_ROTATIONS_PER_SECOND` and its comment with this:

```java
// These can be changed while the robot runs. Find them under Tunables, Tuning, Launcher.
/** How fast the launcher turns while it launches. */
public static final LoggedTunableNumber LAUNCHER_ROTATIONS_PER_SECOND =
    new LoggedTunableNumber("Launcher/RotationsPerSecond", 70.0);
```

The build fails at this point, because `Fuel.java` wants a `double` and gets an object. Ask the object for its
value with `.get()`, in four places in `Fuel.java`. One is in `launcherAtSpeed`:

```java
double error = FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get() - launcherInputs.velocityRotationsPerSecond;
```

The other three are `runLauncher` lines, one in `spinUp` and two in `launch`:

```java
runLauncher(FuelConstants.LAUNCHER_ROTATIONS_PER_SECOND.get());
```

`get()` is inside the loops, so a changed value counts from the next loop on.

Select **Check**.
