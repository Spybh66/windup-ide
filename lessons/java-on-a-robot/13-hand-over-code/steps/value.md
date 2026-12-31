# A lambda with a value

Add this line at the end of the `public Robot()` block:

```java
printReading("Target", () -> 4.2);
```

When the code after the arrow is a single value, that value is what the lambda gives back. There is no `return` and
no `;` inside it. `() -> 4.2` reads "takes nothing, gives 4.2".

A lambda may use anything that the code around it can use. `() -> toSeconds(loops)` would give the seconds since
the robot started, worked out fresh each time it is asked. That is why robot code passes suppliers around: a drive
command is handed a supplier for the stick's position, and asks it again every loop.

Select **Simulate**. The terminal shows `Target: 4.2`. Select **Check**.
