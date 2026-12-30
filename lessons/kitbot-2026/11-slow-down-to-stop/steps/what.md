# Slow down before you get there

The drive-distance command runs at 6 volts until the target, then cuts the power. The robot rolls past.

A person parking a car does not do that. They ease off as the space gets close: fast when far away, slow when
near.

A program can do the same with one multiplication. The distance still to go is called the **error**. Make the
voltage proportional to it:

```java
volts = error * a number
```

A big error gives a big voltage. A small error gives a small one. At the target the error is 0, and so is the
voltage. This is **proportional control**, and it is the most used idea in robot programming.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
