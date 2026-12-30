# Make forward mean forward

You held **S**, which pulls the stick *back*, and the motor ran *forward*. That is backward from what a driver
expects.

It comes from how gamepads report: pushing a stick forward gives a **negative** Y. Every FRC team meets this, and
the fix is one character. A minus sign in front of a value flips its sign:

```java
double stick = -pad.getLeftY();
```

Make that change, then select **Simulate** and **Enable teleop** again. Click on this text, hold **W** for a
second, and select **Check**. This time pushing forward must drive the motor forward.
