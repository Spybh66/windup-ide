# Write a method that answers

`FieldSim` knows where the robot is: it keeps the position in `x`. `Robot` needs a way to ask.

Every method you have written so far was `void`: it did something and gave nothing back. A method can also
**return** a value to whoever called it. You have used such methods often: `getLeftY()` returns a `double`, and
`getFaceDownButton()` returns a `boolean`.

Open `FieldSim.java` and add this method after `reset`:

```java
public double getX() {
  return x;
}
```

Two things changed from a `void` method:

- `double` stands where `void` stood. It is the type of the value that comes back.
- `return x;` hands the value back and ends the method.

A small method like this, which only reports a value the object holds, is called a **getter**. It lets other
classes read `x` without being able to change it.
