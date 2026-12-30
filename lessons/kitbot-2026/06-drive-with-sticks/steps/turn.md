# Turn

The right stick turns the robot. On the keyboard the arrow keys are the right stick.

With the simulation still running and the robot enabled, click on this text. Let go of **W**, hold the **right
arrow** key for a second, then select **Check**.

Follow the numbers through your code:

- The right arrow pushes the right stick to the right, which reads as 1.
- The lambda flips it and scales it: `-1 * 0.8` is `-0.8`. A negative turn is a turn to the right.
- `left` is `0 - (-0.8)`, which is `0.8`. Times 12 is 9.6 volts.
- `right` is `0 + (-0.8)`, which is `-0.8`. Times 12 is -9.6 volts.

The left side goes forward and the right side goes backward, so the robot spins to the right.
