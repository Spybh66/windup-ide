# Write it into the code

A number you typed in the Tuning panel is gone at the next start. To keep it, write it into the code as the
starting value.

In `FuelConstants.java`, change the number at the end of the [`LAUNCHER_KP` line][kp]:

```java
public static final LoggedTunableNumber LAUNCHER_KP = new LoggedTunableNumber("Launcher/KP", 0.4);
```

The finished code uses 0.4. Any value from 0.2 to 1.0 passes.

The Tuning panel can also write it for you. Set `KP` to the value you want and select **Save to code** beside it.
Undo in the file takes it back.

Select **Check**.

```links
kp: code src/main/java/first/robot/subsystems/fuel/FuelConstants.java LAUNCHER_KP =
```
