# while: repeat as long as something is true

Add these lines at the end of the `public Robot()` block:

```java
int count = 3;
while (count > 0) {
  System.out.println("Starting in " + count);
  count = count - 1;
}
```

A `while` looks like an `if`, and it starts the same way: when the part in the round brackets is `true`, the block
runs. The difference comes at the closing `}`. An `if` carries on. A `while` goes **back up** and asks the question
again.

Follow it through:

1. `count` is 3. Is 3 greater than 0? Yes. Print, then `count` becomes 2.
2. Is 2 greater than 0? Yes. Print, then `count` becomes 1.
3. Is 1 greater than 0? Yes. Print, then `count` becomes 0.
4. Is 0 greater than 0? No. The loop is over.

The line `count = count - 1;` matters. Without it `count` stays 3, the answer stays yes, and the loop never ends.
Check that it is there before you simulate. If the terminal ever fills with one line over and over, press F1, run
`WPILib: Stop Robot Simulation`, and fix the loop.

Select **Simulate**. The terminal counts down from `Starting in 3` to `Starting in 1`. Select **Check**.
