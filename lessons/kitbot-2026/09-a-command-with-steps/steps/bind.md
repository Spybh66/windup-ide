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

A graph shows the steps. In AdvantageScope, set up as in the lesson on logging, add a **Line Graph** tab. In the list
on the left, open the folder `Fuel`. Drag `Volts` from `Launcher` onto the graph, then `Volts` from `Feeder`. Hold
**P** again. The launcher line jumps up and stays there. The feeder line drops below zero, and one second later it
jumps above it. When you let go, both go back to 0.
