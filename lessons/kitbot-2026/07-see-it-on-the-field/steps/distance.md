# Log the distance driven

A pose is hard to read as numbers. Log something simpler too: how far the robot has driven. That is the average
of the two sides.

Add this line after the one you just wrote:

```java
Logger.recordOutput(
    DriveConstants.NAME + "/DistanceMeters", (inputs.leftPositionMeters + inputs.rightPositionMeters) / 2.0);
```

The round brackets around the sum matter. Without them Java would divide first and add second.

Now drive:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text and hold **W** for two seconds.
4. Select **Check**.

The check passes when the logged distance has gone past 1 meter.
