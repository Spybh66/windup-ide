# Write a method

Add this method inside the class, after the `Timer timer = new Timer();` line:

```java
public void runIntake(boolean on) {
  if (on) {
    motor.setThrottle(0.5);
  } else {
    motor.setThrottle(0);
  }
}
```

The first line is the method's **signature**. Read it piece by piece:

- `public` lets other code call it.
- `void` means it gives nothing back. `getLeftY` gives back a `double`, and `runIntake` only does something.
- `runIntake` is the name you chose. Method names start with a small letter and say what the method does.
- `boolean on` is a **parameter**: a value the caller hands in. Inside the method it works like a variable.

Nothing calls the method yet, so the robot behaves as before. A method only runs when it is called.
