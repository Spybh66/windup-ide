# Add one, every loop

`robotPeriodic` runs 50 times each second. If it adds one to [`loops`][loops] each time, `loops` counts the runs.

Find [the empty block][periodic]:

```java
public void robotPeriodic() {}
```

and put a statement in it:

```java
public void robotPeriodic() { loops = loops + 1; }
```

In maths, `loops = loops + 1` looks wrong. In Java, `=` does not mean "is equal to". It means **put the value on
the right into the box on the left**. So the line reads: take what is in `loops`, add one, and put the result back
in `loops`.

Programmers add one so often that Java has a short way to write it: `loops++;`. Either is fine.

```links
loops: code src/main/java/first/robot/Robot.java int loops = 0;
periodic: code src/main/java/first/robot/Robot.java public void robotPeriodic()
```
