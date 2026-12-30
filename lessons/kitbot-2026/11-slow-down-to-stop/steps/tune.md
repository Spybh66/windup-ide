# Tune it

Picking the number for kP is called **tuning**. Try it, with the simulation and AdvantageScope:

- Set `DISTANCE_KP` to `1.0`. The robot creeps toward the target and takes a long time to get there.
- Set it to `30.0`. The voltage stays at the limit until the robot is almost there, which is close to what the
  earlier command did. The robot may run past and come back.

A good kP gets there fast and does not run past. Finding it is a matter of trying a value, watching the log, and
trying another.

Put `6.0` back when you are done, so the next lesson starts from the same code.
