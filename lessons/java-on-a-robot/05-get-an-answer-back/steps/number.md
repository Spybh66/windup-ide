# Return a number

The robot's loop runs 50 times each second. A method can turn a count of loops into seconds.

Add this method after the `}` that ends `isLow`:

```java
public int toSeconds(int loopCount) {
  return loopCount / 50;
}
```

It takes an `int` and returns an `int`. To see its answer, add this line at the end of the `public Robot()` block:

```java
System.out.println("75 loops in seconds: " + toSeconds(75));
```

Select **Simulate** and look for the line in the terminal:

```
75 loops in seconds: 1
```

75 loops are one and a half seconds, and the robot says 1. Dividing two `int` values gives an `int`: Java drops
everything after the point. It does not round. The next step fixes that.

Select **Check**.
