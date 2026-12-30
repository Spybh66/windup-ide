# Code you hand to someone else

A command is a block of code that the scheduler runs later, a step at a time. So the program needs a way to hand
a block of code to the scheduler without running it on the spot.

Java writes that as a **lambda**:

```java
c -> {
  // the command's code
}
```

Read `->` as "goes to". On the left is a parameter. On the right is a block. Nothing in the block runs when Java
reaches this line. The whole thing is a value, like a number, that can be passed to a method and run later.

When the scheduler runs the block, it passes in an object, here named `c`. `c` is the command's link to the
scheduler. The block uses it to say "I am waiting, let the rest of the robot have a turn".
