# Read a button

A stick gives a number. A button gives a `boolean`: `true` while it is held, `false` when it is not.

The block of `teleopPeriodic` is about to hold more than one statement, so write it over several lines. Replace
the whole method with this:

```java
public void teleopPeriodic() {
  boolean pressed = pad.getFaceDownButton();
}
```

`getFaceDownButton` is the bottom button of the four on the right of a gamepad: A on an Xbox controller.

The motor is not told to do anything yet. That comes next.
