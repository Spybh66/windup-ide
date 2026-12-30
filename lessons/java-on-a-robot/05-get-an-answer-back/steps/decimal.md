# int or double

When the part after the point matters, the method has to work with `double` values.

Change two things in `toSeconds`: the return type, and the number it divides by.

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
