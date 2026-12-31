# A shot has two halves

A shot goes wrong in two ways: the robot points the wrong way, or the launcher is too slow. The driver has to watch both
and hold two buttons, **U** to aim and **P** to launch.

Perry's driver holds one. In the first lesson you followed that button to `aimedShot`, which starts turning and
spinning at once, waits until both are done, and then feeds. In this lesson you write your own.

You need three things you have seen but not written:

- A **trigger** that is not a button.
- `c.fork`, to start two commands and go on.
- A **priority**, so nothing ends a shot by accident.
