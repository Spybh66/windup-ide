# Optional: maybe there is no answer

Which tried shot is closest to where the robot is? From 3.1 meters it is the one at 3.0. From 9 meters there is no good
answer, because nobody tried a shot from there.

A method that returns a `ShotPoint` has to return something. It could return `null`, which means "no object". Then
everyone who calls it has to remember to check, and the program stops when somebody forgets.

An **Optional** is a box that holds one thing or is empty. `Optional<ShotPoint>` in front of a method says it right
there: maybe there is no point. You cannot use what is in the box without saying what to do when it is empty:

- `box.isPresent()` asks if there is something in it.
- `box.orElse(other)` takes it out, or gives you `other` when it is empty.
- `box.map(...)` changes what is in it, and leaves an empty box empty.

WPILib uses it for the alliance. `MatchState.getAlliance()` returns an `Optional<Alliance>`, because before a match
starts, the robot may not have been told its color.

Answer the question, then select **Check**.
