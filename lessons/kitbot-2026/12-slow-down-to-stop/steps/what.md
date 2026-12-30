# Slow down before you get there

The drive-to-pose command runs at full speed until the target, then stops. The robot slides past.

A person parking a car does not do that. They ease off as the space gets close: fast when far away, slow when
near.

A program can do the same with one multiplication. Make the speed proportional to the error:

```java
speed = error * a number
```

A big error gives a big speed. A small error gives a small one. At the target the error is 0, and so is the
speed. This is **proportional control**, and it is the most used idea in robot programming.

A swerve robot can do it on three things at once: x, y and heading. So the finished command will drive to any
pose on the field, facing any way.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
