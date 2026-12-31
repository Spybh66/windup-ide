# The Robot Map

The **Robot Map** section of the Explorer shows what your robot program is made of. **WPILib: Show Robot Map** opens it.
Click an entry to go to the code.

- **Controls**: each gamepad, and what each button does.
- **Your mechanisms**: the motors and sensors of each one with their ports, its default command and its commands.
- **Ports in use**: every CAN ID, PWM port and digital port by number, with the next free ID on each CAN bus.

It is read from the code under `src/main/java`, so it needs no build and follows what you type, saved or not.

Java code in another folder of the project, such as a program that a lesson hands out to read, gets an entry of its own
named after the folder. Its ports are not mixed with yours, and it gets no warnings.

## Robot warnings

The same reading finds mistakes that compile and then go wrong on a robot. They are underlined in the editor and listed
under **Problems** with the source **Robot**, and a device with a port problem has a warning sign in the map.

| Code | What it means |
|---|---|
| `same-port` | Two devices use one port. On CAN, only devices of the same kind clash |
| `can-id` | A CAN ID over 62 or below 0 |
| `blocks-the-loop` | `Thread.sleep` or `Timer.delay` in a robot, mechanism or command: everything else waits too |
| `endless-loop` | A loop that never lets the rest of the robot run |
| `new-every-loop` | A motor, sensor or mechanism made again in every loop |
| `command-not-run` | `intake.collect();` on its own line makes a command and does nothing with it |
| `no-requirement` | A command that moves a mechanism without naming it, so two commands can fight over it |
| `no-scheduler` | Buttons are bound to commands and `robotPeriodic()` never runs the scheduler |

They stay quiet when they are not sure, so no warning does not mean no mistake. The setting `wpilib.robotWarnings`
turns them off.

There is no warning for a motor without a current limit: current TalonFX and Spark firmware has one by default.

## What it cannot see

- It reads the source and does not run it. A port that comes from a constant, simple arithmetic or a constructor's
  argument is found. One that is worked out in another way shows the code instead of a number.
- It knows the devices of WPILib, CTRE and REV, and the swerve project that CTRE's Tuner X writes. Devices of other
  vendors are missing.
- Buttons appear when they are bound to commands. Code that asks a gamepad for a button itself does not.
- Two devices in the branches of an `if` or `switch`, such as real and simulated hardware on the same port, are shown
  as one.
