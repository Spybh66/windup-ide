# Where the real drive is described

The handed-out drive has real hardware classes already. What it needs from a team is the numbers that describe
the robot that was built. They are in one file. Select **Show the file** to open `TunerConstants.java`, and read
it without changing it.

A file like this is written by a program from the motor's maker, **Tuner X**, which asks about the robot and
measures some of the answers. Look for:

- [`kCANBus`][bus]: the name of the CAN bus the drive's devices are on.
- [`kDriveGearRatio`][ratio] and `kSteerGearRatio`: how many turns of each motor make one turn of the wheel, or one turn
  of the module.
- [`kWheelRadius`][radius]: the size of the wheel. With the gear ratio, it turns motor rotations into meters.
- [`kSpeedAt12Volts`][speed]: the robot's top speed. Your stick commands read it through
  `drive.getMaxLinearSpeedMetersPerSec()`.
- For each module, three IDs: one for the [drive motor][drive], one for the [steer motor][steer] and one for the
  [encoder][encoder], the sensor that measures which way the wheel points. For example, `kFrontLeftDriveMotorId`.
- `kFrontLeftXPos` and `kFrontLeftYPos`: where the module sits on the robot.
- [`kFrontLeftEncoderOffset`][offset]: which way the wheel points when its sensor reads zero. It is different for every
  module of every robot, and it is measured, not worked out.

```visual robot-3d
description: The KitBot with the encoder of its front left module marked. Each module has a drive motor, a steer motor and an encoder, and each of them has its own CAN ID.
part: front-left-encoder
```

Read the note at the top of the file. The gear ratios and the wheel size are for MK5n modules, taken from a
summary and not from a robot. The IDs, offsets, positions and gains are from another robot of ours.

So before this code drives a real KitBot, this file must be made again with Tuner X for the robot that was
built, and checked against it. A wrong offset makes a wheel point the wrong way. A wrong ratio makes every
distance wrong.

```links
bus: code src/main/java/frc/robot/generated/TunerConstants.java CANBus kCANBus =
ratio: code src/main/java/frc/robot/generated/TunerConstants.java double kDriveGearRatio =
radius: code src/main/java/frc/robot/generated/TunerConstants.java Distance kWheelRadius =
speed: code src/main/java/frc/robot/generated/TunerConstants.java LinearVelocity kSpeedAt12Volts =
offset: code src/main/java/frc/robot/generated/TunerConstants.java Angle kFrontLeftEncoderOffset =
drive: part front-left-drive-motor
steer: part front-left-steer-motor
encoder: part front-left-encoder
```
