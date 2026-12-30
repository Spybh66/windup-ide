# The code you are handed

Working out what four wheels must do to move a robot one way while it turns another way takes a lot of careful
code. Our team wrote that code once and reuses it every year.

It is in your project already. Look in the file list for the folder `src/main/java/frc`:

- `frc/robot/subsystems/drive` has `Drive.java`, the drive mechanism.
- `frc/robot/generated` has `TunerConstants.java`, the numbers that describe the modules.
- `frc/lib` is the team's library that the drive is built on.

Select **Show the file** to look at `Drive.java`. You do not need to understand it. Scroll until you find
`runVelocity` and `stop`. Those two methods are most of what you will use.

You will not edit anything in the `frc` folder. You will **command** it: tell the drive how fast to go and in
which direction, and let it work out the wheels.

Everything you write goes in the folder `src/main/java/first/robot`. The fuel mechanism is yours to write from
the hardware up.
