# Bind it and launch

In `RobotContainer.java`, add the binding between the other two:

```java
driver.rightBumper().whileTrue(fuel.launch());
```

On the keyboard the right bumper is **P**.

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text, hold **P** for two seconds, then let go.
4. Select **Check**.

While you hold the key, the launcher gets 10.6 volts. The feeder gets -6 volts for the first second and 9 volts
after it.
