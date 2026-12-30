# What you learned

One setting now chooses the robot's sensor. You used:

- `String`: the type of a variable that holds text.
- `switch`: picks one of several results by the value in its brackets.
- `case` and `default`: one named value, and everything else.
- **Anonymous class**: `new DistanceSensor() { ... }` writes a small class and makes one object of it, on the spot.

The KitBot program has a setting like this one. It says whether the code runs on the real robot or in the
simulator, and a `switch` hands each mechanism the matching hardware classes.

One piece of Java is left before the KitBot: passing code itself to a method.
