# Real or simulated?

Open `Constants.java`. You were handed these lines in the second lesson:

```java
public enum Mode {
  REAL,
  SIM
}

public static final Mode CURRENT_MODE = RobotBase.isReal() ? Mode.REAL : Mode.SIM;
```

An **enum** is a type whose values are a short, fixed list of names. A `Mode` is either `Mode.REAL` or
`Mode.SIM`, and nothing else.

`RobotBase.isReal()` is a question the robot library answers: true on a robot, false in a simulator.

The `? :` is a short `if` that gives a value. Read `question ? a : b` as "if the question is true, the value is
`a`, otherwise it is `b`". So `CURRENT_MODE` is `Mode.REAL` on a robot and `Mode.SIM` here.
