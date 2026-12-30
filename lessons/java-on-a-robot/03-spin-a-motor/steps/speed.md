# Keep the speed in a variable

The throttle will be `0.5`. That is not a whole number, so `int` cannot hold it. Java's type for numbers with a
decimal point is `double`.

Add this line after the motor:

```java
double speed = 0.5;
```

You could type `0.5` at every place that needs it. Giving the number a name is better: the code says what the
number means, and there is one place to change it.
