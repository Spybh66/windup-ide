# All or nothing

In the last lesson the robot drove at half power until it crossed the mark, then cut the power. It stopped a
little past the mark, and going faster made that worse.

The code only knew two speeds: go and stop. A person parking a car does not drive like that. They go quickly
while the space is far away and ease off as it gets close.

That can be written as arithmetic:

- Work out how far is left. This is called the **error**.
- Make the power **proportional** to it: big error, big power. Small error, small power. No error, no power.

One multiplication does it. This is the simplest form of a **control loop**, and FRC robots use it for driving,
turning, arms, elevators and shooters.

This lesson continues from the last one. `FieldSim.java` should still have `getX`.
