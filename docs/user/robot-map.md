# The Robot Map

The **Robot Map** section of the Explorer shows what your robot program is made of. **WPILib: Show Robot Map** opens it.
Click an entry to go to the code.

- **Controls**: each gamepad, and what each button does.
- **Your mechanisms**: the motors and sensors of each one with their ports, its default command and its commands.
- **Ports in use**: every CAN ID, PWM port and digital port by number, with the next free ID on each CAN bus.

It is read from the code under `src/main/java`, so it needs no build and follows what you type, saved or not.

## What it cannot see

- It reads the source and does not run it. A port that comes from a constant, simple arithmetic or a constructor's
  argument is found. One that is worked out in another way shows the code instead of a number.
- It knows the devices of WPILib, CTRE and REV, and the swerve project that CTRE's Tuner X writes. Devices of other
  vendors are missing.
- Buttons appear when they are bound to commands. Code that asks a gamepad for a button itself does not.
- Two devices in the branches of an `if` or `switch`, such as real and simulated hardware on the same port, are shown
  as one.
