# Turn

To turn right, the left side has to go faster than the right side. So take the turn wish and **add** it to one
side and **subtract** it from the other.

Read the right stick, and change the two `setThrottle` lines:

```java
double forward = -pad.getLeftY();
double turn = pad.getRightX();
left.setThrottle(forward + turn);
right.setThrottle(forward - turn);
```

Work through it with numbers, the way you would check any formula:

- Stick forward only: `forward` is 1 and `turn` is 0. Left gets 1, right gets 1. Straight ahead.
- Turn right only: `forward` is 0 and `turn` is 1. Left gets 1, right gets -1. The robot spins right.
- Both at half: left gets 0.5 + 0.5 = 1, right gets 0.5 - 0.5 = 0. A curve to the right.

`+` and `-` work on `double` values the way they do on paper. Java also has `*` for multiply and `/` for divide.

Try it: **Simulate**, **Enable teleop**, **Use the keyboard as a gamepad**, click on this text, and hold the
**Right Arrow** key for a second. Then select **Check**.
