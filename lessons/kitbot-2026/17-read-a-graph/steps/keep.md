# Write it into the code

The number you typed on the dashboard is gone when the program stops. To keep it, write it into the code as the
starting value.

In `FuelConstants.java`, change the number at the end of the `LAUNCHER_KP` line:

```java
public static final LoggedTunableNumber LAUNCHER_KP = new LoggedTunableNumber("Launcher/KP", 0.4);
```

The finished code uses 0.4. Any value from 0.2 to 1.0 passes.

Select **Check**.
