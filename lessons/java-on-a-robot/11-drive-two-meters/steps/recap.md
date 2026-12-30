# What you learned

Your robot now drives a distance instead of a time. You used:

- **Return values**: a method can hand a value back. Its type takes the place of `void`.
- **`return`**: gives the value back and ends the method.
- **Getters**: small methods that let other classes read what an object holds.
- **Feedback**: measure, compare, act, on every loop.

Look at where the robot stopped: a little past 4 meters, not exactly on it. The robot was still moving on the
loop where it noticed. Driving slower makes the overshoot smaller, and makes the trip longer.

Try it: change `0.5` to `1.0` and run autonomous again. The checks still pass, but
the robot stops further past the mark. Good robots slow down as they get close. That idea is called
**proportional control**, and it is where this track goes next.

On a real robot the position does not come from a pretend floor. It comes from **encoders**, sensors that count
how far the wheels have turned. The code that uses the number is the same.
