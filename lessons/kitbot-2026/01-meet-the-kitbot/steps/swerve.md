# A swerve drive

Most simple robots steer like a tank: the left wheels and the right wheels turn at different speeds. A tank can
only roll the way it is pointing.

A swerve drive has four **modules**, one at each corner. Each module has [one wheel][wheel] and two motors:

- a [**drive motor**][drive], which spins the wheel
- a [**steer motor**][steer], which turns the whole wheel to point in any direction

```visual robot-3d
description: The KitBot on its swerve drive, with the front left wheel marked. Each corner has a wheel, a drive motor, a steer motor, and a sensor that measures which way the wheel points.
part: front-left-wheel
```

Because every wheel can point anywhere, a swerve robot can do three things at once:

- drive forward or backward
- slide to the left or to the right, without turning
- turn on the spot

It can drive across the field in a straight line while spinning. That is hard to picture and fun to see, and you
will see it in a few lessons.

Our modules are the **MK5n** from Swerve Drive Specialties, with Kraken motors.

```links
wheel: part front-left-wheel
drive: part front-left-drive-motor
steer: part front-left-steer-motor
```
