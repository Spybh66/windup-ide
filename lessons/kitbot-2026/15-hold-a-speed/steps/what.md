# Volts are not a speed

`launch` gives the launcher 10.6 volts, waits one second, and feeds. But what throws the fuel is speed, not
volts. In the simulator the launcher ends up at 78 rotations per second. After one second it turns at only about
50 to 55, so the first fuel leaves slowly and lands short. On a weak battery it is worse.

Setting volts and hoping for the speed is called **open loop** control. **Closed loop** control measures what
really happens and corrects the volts. You did that for position, with kP, when you drove to a pose. In this
lesson you do it for speed.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
