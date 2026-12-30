# A loop that ends from the inside

Sometimes the question belongs in the middle of the loop, not at the top. Then the loop is written to run
"forever", and a line inside it ends it.

Add these lines under the `for` loop:

```java
double metersToGo = 3.0;
while (true) {
  System.out.println("Meters to go: " + metersToGo);
  if (metersToGo <= 1.0) {
    break;
  }
  metersToGo = metersToGo - 1.0;
}
```

- `while (true)` asks a question whose answer is always yes. By itself this loop would never end.
- `break` leaves the loop at once. Java carries on after the loop's closing `}`.

This loop pretends the robot drives toward a wall and stops one meter away. Each pass prints the distance, then
either stops or moves one meter closer.

Robot code uses `while (true)` a lot. A job such as "run the intake" has no natural end: it repeats a small step
until something else stops it. You will write loops like that in the KitBot lessons.

Select **Simulate**. The terminal shows `Meters to go: 3.0`, then `2.0`, then `1.0`. Select **Check**.
