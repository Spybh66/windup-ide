# for: count from here to there

Counting is so common that Java has a loop made for it. Add these lines under [the `while` loop][loop]:

```java
for (int i = 1; i <= 4; i++) {
  System.out.println("Checking motor " + i);
}
```

The round brackets of a `for` hold three parts, with `;` between them:

- `int i = 1` runs once, before the loop starts. It makes the counter.
- `i <= 4` is the question asked before each pass, like the one of a `while`.
- `i++` runs after each pass. It adds one to `i`.

The `while` loop from the last step needed the same three things: [a start][start], [a question][ask] and [a step][down]. They were spread over three lines. A `for` keeps
them together on one, so none of them gets forgotten.

`i` is the name programmers give a counter when no better name comes to mind.

Select **Simulate**. The terminal shows four lines, `Checking motor 1` to `Checking motor 4`. Select **Check**.

```links
loop: code src/main/java/first/robot/Robot.java while (count > 0)
start: code src/main/java/first/robot/Robot.java int count = 3;
ask: code src/main/java/first/robot/Robot.java count > 0
down: code src/main/java/first/robot/Robot.java count = count - 1;
```
