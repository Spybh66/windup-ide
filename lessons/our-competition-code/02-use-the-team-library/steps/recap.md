# What you learned

Your fuel mechanism is built the way Perry's are. You used:

- **A shared library**: code for any robot, written once and kept in `frc/lib`.
- **Actuator**: a motor and what it turns, with a real and a simulated version ready.
- `Device.CAN`: an ID and its bus, which refuses to be used twice.
- **Control on the motor**: you send a speed, and the motor does the sum 1000 times a second.
- **Gains in amps**: kP for what is missing, kV for the first guess.
- **Units**: `Volts.of(9.0)` to make a value, `.in(RotationsPerSecond)` to read one.
- **A factory method**: what every roller has is in the method, and what differs is in the call.

One thing to know for a real robot: control in amps needs a Phoenix Pro license on the motor. Ask a mentor if yours has
one.

Next, the driver gets one button that aims and launches.
