# A method that gives back a number

`periodic` in `Drive.java` already works out the distance driven, inside the `Logger.recordOutput` line. The new
command needs the same number. Give that arithmetic a name, so both can use it.

Add this method to `Drive.java`, after `stop`:

```java
/** How far the robot has rolled since it started: the average of the two sides. */
public double getDistanceMeters() {
  return (inputs.leftPositionMeters + inputs.rightPositionMeters) / 2.0;
}
```

The word before a method's name is the type of value it gives back. `void` means it gives nothing back. This one
says `double`.

`return` ends the method and hands the value to whoever called it. That value is the method's **return value**.
A call to `getDistanceMeters()` can stand anywhere a number can.

Use it in `periodic`. Change the distance output to:

```java
Logger.recordOutput(DriveConstants.NAME + "/DistanceMeters", getDistanceMeters());
```
