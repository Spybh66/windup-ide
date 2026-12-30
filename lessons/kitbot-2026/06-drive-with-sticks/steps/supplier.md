# A value that is asked for again and again

The intake command needed no information from outside. A drive command does: it has to know where the driver's
sticks are, and that changes all the time.

Passing the stick's value as a plain `double` would not work. A command is built once, when the robot turns on.
It would get the stick's value at that moment, 0, and keep it for the whole match.

The command needs a way to **ask** for the value, each time it wants it. Java's name for that is a **supplier**.
A `DoubleSupplier` is an object with one method, `getAsDouble()`, which gives back a `double` each time it is
called.

A lambda can be a supplier. This one has no parameters, so the brackets on the left are empty:

```java
() -> driver.getLeftY()
```

It does not read the stick when this line runs. It is a piece of code that reads the stick whenever somebody
calls `getAsDouble()` on it.
