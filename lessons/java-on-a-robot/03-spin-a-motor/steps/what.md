# What a motor controller is

A robot's code never touches a motor directly. Each motor is wired to a **motor controller**, a small box that
sets how much power the motor gets. The code talks to the controller.

The power is a number from `-1` to `1`, called the **throttle**:

- `1` is full power forward
- `0` is stopped
- `-1` is full power backward
- `0.5` is half power forward

Each controller is plugged into a numbered **port** on the robot's computer. This lesson uses a controller on
port 0. In the simulator there is no real wiring, so any port works, but the number in the code must match the port
you look at.
