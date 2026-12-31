# Use the answer

A call to a method that returns a value can be written anywhere a value of that type fits. [`isLow`][low] returns a
`boolean`, and an `if` wants a `boolean`.

In [`reportBattery`][report], change the `if` line from

```java
if (volts < 12.0) {
```

to

```java
if (isLow(volts)) {
```

Java runs `isLow` first, with the value of `volts`. The call is then replaced by what came back, `true` or `false`,
and the `if` uses that.

The program prints the same lines as before. The gain is in the reading: the line says what is being asked, and the
rule for "low" lives in one small method.

Select **Simulate**, then **Check**.

```links
report: code src/main/java/first/robot/Robot.java public void reportBattery(double volts)
low: code src/main/java/first/robot/Robot.java public boolean isLow(double volts)
```
