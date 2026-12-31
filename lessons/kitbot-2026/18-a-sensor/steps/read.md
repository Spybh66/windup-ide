# Play the part of the fuel

Nothing in the simulator blocks the beam, so you stand in for the fuel by changing what the sensor reads.

1. Select **Simulate**, then **Enable teleop**.
2. In the Simulation GUI, open the **Hardware** menu at the top and select **DIO**, which stands for digital
   input and output. A small window named DIO appears.
3. The row marked `In[0]` is input 0. Its box reads `1 (high)`, which means true: the eye sees the light.
4. Select the box and pick `0 (low)`, which means false: something blocks the beam.
5. Wait a second, then select **Check**.

At the moment you change the input, `Fuel/Hopper/Full` turns true. You can watch it in the editor: the
[line of `full`][full] in `HopperSensorIO.java` shows its latest value at the end. It is also in AdvantageScope, in
the `AdvantageKit` folder.

Then set input 0 back to high, so the hopper is empty again.

If the check does not pass, make sure the robot was enabled when you changed the input.

```links
full: code src/main/java/first/robot/subsystems/fuel/HopperSensorIO.java public boolean full = false;
```
