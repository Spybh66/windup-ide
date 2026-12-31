# Write a lambda

Now hand [`runTwice`][twice] something to do. Add this line at the end of the `public Robot()` block:

```java
runTwice(() -> System.out.println("Beep"));
```

The part inside the outer brackets is the lambda:

```java
() -> System.out.println("Beep")
```

- `()` is its list of parameters. It has none.
- `->` is read as "goes to".
- After the arrow is the code to run.

Java does **not** print `Beep` when it reaches this line. It wraps the code up as a `Runnable` object and passes it
to `runTwice`. The printing happens inside `runTwice`, each time it calls `job.run()`.

A lambda is a short way to write what the last lesson did with an anonymous class: an object that implements an
interface with one method.

Select **Simulate**. The terminal shows `Beep` two times. Select **Check**.

```links
twice: code src/main/java/first/robot/Robot.java public void runTwice(Runnable job)
```
