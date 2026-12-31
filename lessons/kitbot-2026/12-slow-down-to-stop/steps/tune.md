# Tune it

Picking the number for kP is called **tuning**. Try it, with the simulation and AdvantageScope:

- Set `DRIVE_KP` to `0.5`. The robot creeps toward the target and takes a long time to get there.
- Set it to `20.0`. The speed stays at the limit until the robot is almost there, which is close to what the
  first version did. The robot may run past and come back.

A good kP gets there fast and does not run past. Finding it is a matter of trying a value, watching the log, and
trying another.

Put `2.5` back when you are done, so the next lesson starts from the same code.

You can also give the routine a harder target. In `RobotContainer.java`, a `Transform2d` of
`(1.0, 0.5, new Rotation2d(Math.PI / 2))` is a meter forward, half a meter to the left, and a quarter turn. Put
the original back afterward.

Answer the question, then select **Check**.
