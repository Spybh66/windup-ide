# int or double

When the part after the point matters, the method has to work with `double` values.

Change two things in [`toSeconds`][seconds]: the return type, and [the number it divides by][divide].

```java
public double toSeconds(int loopCount) {
  return loopCount / 50.0;
}
```

`50` is an `int` and `50.0` is a `double`. As soon as one side of a division is a `double`, Java keeps the
decimals.

Select **Simulate**. The line now reads:

```
75 loops in seconds: 1.5
```

How to choose between the two types:

- Use `int` for things you count: loops, game pieces, a port number.
- Use `double` for things you measure: volts, meters, seconds.

Select **Check**.

```links
seconds: code src/main/java/first/robot/Robot.java toSeconds(int loopCount)
divide: code src/main/java/first/robot/Robot.java return loopCount / 50
```
