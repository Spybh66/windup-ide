# Print once each second

Printing [`loops`][loops] in every run would fill the terminal with 50 lines each second. The robot should print only when
a whole second has passed, which is every 50th run.

Add an `if` in [`robotPeriodic`][periodic], after the line that adds one:

```java
if (loops % 50 == 0) {
  System.out.println("Seconds: " + loops / 50);
}
```

Three new things are in there:

- `if ( ... ) { ... }` runs its block only when the part in brackets is true.
- `%` gives the **remainder** of a division. `loops % 50` is 0 when `loops` is 50, 100, 150 and so on.
- `==` asks "are these equal?". One `=` puts a value in a box, two compare.

In the print, `"Seconds: " + loops / 50` joins text and a number. `loops / 50` divides two whole numbers, and Java
keeps the result whole: 150 / 50 is 3.

Simulate, wait for `Seconds: 3` in the terminal, then select **Check**.

```links
periodic: code src/main/java/first/robot/Robot.java public void robotPeriodic()
loops: code src/main/java/first/robot/Robot.java int loops = 0;
```
