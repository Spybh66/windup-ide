# A stick is never exactly at rest

First, a small problem with real controllers. A stick that is let go does not come back to exactly 0. It might
rest at 0.03. The robot would creep, slowly, with nobody touching it.

The fix is a **deadband**: any value closer to zero than some limit is treated as zero.

Open `DriveCommands.java`. Add a constant inside the class, after the
[`private DriveCommands() {}` line][constructor]:

```java
/** A stick that is let go does not sit at exactly zero. Anything smaller than this counts as zero. */
public static final double STICK_DEADBAND = 0.1;
```

The robot library has the method that uses it. `MathUtil.applyDeadband(value, deadband)` gives back 0 when the
value is inside the deadband, and the value when it is outside.

Keyboard keys are all or nothing, so you will not see the creep with them. A real controller works in the simulator
too: turn keyboard driving off, plug the controller in and press any of its buttons. The Driver Station panel then
names it.

```links
constructor: code src/main/java/first/robot/commands/DriveCommands.java private DriveCommands() {}
```
