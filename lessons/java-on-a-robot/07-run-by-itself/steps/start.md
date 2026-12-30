# Start the clock when autonomous starts

`autonomousPeriodic` runs 50 times each second. If it started the timer, the timer would restart 50 times each
second and never get anywhere.

Each mode has a second method that runs **once**, at the moment the mode begins. For autonomous it is
`autonomousStart`. That is where a clock belongs.

The template put example code in `autonomousStart`. Replace what is inside it, so the method reads:

```java
public void autonomousStart() {
  timer.restart();
}
```

`restart` sets the timer back to zero and starts it running. Using `restart` and not `start` matters: the second
time autonomous runs, the timer begins from zero again.
