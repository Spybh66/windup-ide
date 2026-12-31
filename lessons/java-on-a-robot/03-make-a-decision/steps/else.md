# Otherwise

With a good battery the robot would stay silent, and the drivers could not tell a good battery from a program that
did not run. `else` adds a second block, for when the answer is `false`.

Change [the `if`][if] so it reads:

```java
if (batteryLow) {
  System.out.println("Charge the battery");
} else {
  System.out.println("Battery is good");
}
```

Exactly one of the two blocks runs. Never both, never neither.

To see the second block run, pretend someone put in a fresh battery. Change [the first value][volts] from `11.4` to `12.6`:

```java
double batteryVolts = 12.6;
```

Select **Simulate**. The terminal now shows:

```
Battery low: false
Battery is good
```

You changed one number and the program took the other path. Select **Check**.

```links
if: code src/main/java/first/robot/Robot.java if (batteryLow)
volts: code src/main/java/first/robot/Robot.java double batteryVolts =
```
