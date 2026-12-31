# Ask a yes or no question

Add two lines under [the one you just wrote][volts]:

```java
boolean batteryLow = batteryVolts < 12.0;
System.out.println("Battery low: " + batteryLow);
```

- `batteryVolts < 12.0` is a **comparison**. It asks "is the voltage less than 12?". The answer is `true` or
  `false`.
- `boolean` is the type that holds such an answer. A `boolean` variable is always one of the two.
- The `=` puts the answer in `batteryLow`, the same way it put 11.4 in `batteryVolts`.

Java has six comparisons:

- `<` is less than, and `>` is greater than.
- `<=` is less than or equal, and `>=` is greater than or equal.
- `==` is equal, and `!=` is not equal.

You used `==` in the last lesson, in [`loops % 50 == 0`][every].

Select **Simulate**. Near the top of the terminal, look for:

```
Battery low: true
```

11.4 is less than 12, so the answer is `true`. Select **Check**.

```links
volts: code src/main/java/first/robot/Robot.java double batteryVolts =
every: code src/main/java/first/robot/Robot.java loops % 50 == 0
```
