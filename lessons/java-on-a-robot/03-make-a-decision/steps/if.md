# Act on the answer

In the last lesson you wrote an `if` with a comparison in its round brackets. What an `if` wants there is a
`boolean`, and a comparison is one way to make a `boolean`. A `boolean` variable such as [`batteryLow`][low] works as well.

Add these lines under [the print][print]:

```java
if (batteryLow) {
  System.out.println("Charge the battery");
}
```

The block between `{` and `}` runs only when `batteryLow` is `true`. When it is `false`, Java skips the block and
carries on after the `}`.

Select **Simulate**. The terminal shows:

```
Battery low: true
Charge the battery
```

Select **Check**.

```links
print: code src/main/java/first/robot/Robot.java System.out.println("Battery low: " + batteryLow);
low: code src/main/java/first/robot/Robot.java boolean batteryLow
```
