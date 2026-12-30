# Call it from autonomous

A parameter takes any value of its type, not only a variable. `timer.get() < 2.0` is a `boolean`, so it can be
handed straight in.

Replace what is inside `autonomousPeriodic`, so the method reads:

```java
public void autonomousPeriodic() {
  runIntake(timer.get() < 2.0);
}
```

Six lines became one, and it still says what it does: run the intake while less than two seconds have passed.

Select **Simulate**, then **Enable autonomous**, wait three seconds, and select **Check**.
