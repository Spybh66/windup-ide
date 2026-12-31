# What you learned

Your robot scores from any place in its range, for either alliance. You used:

- **Alliance flipping**: write a place once, for one side, and turn it for the other.
- **Units**: `Distance` and `AngularVelocity`, so nobody mixes up meters and inches.
- **Interpolation**: a few measured points, and a good guess everywhere in between.
- `Supplier<...>`: hand over a value that is asked for again every loop.
- **Two methods with one name**: one takes a speed, and one uses the usual speed.
- **Holding back**: a shot that cannot score is not a shot.

One thing is not finished. Pushing the stick forward drives toward the red hub, which is right for a driver on the blue
side. Drivers on the red side look the other way, so for them both directions of the left stick have to change sign.
Perry does this in its `DriveCommands`. You have everything you need to add it.

You can also read the rest of Perry. Start with `github.com/WHS-FRC-3467/Skip-5.16-Offseason-Perry`, and use what the
first lesson taught: pick one thing the robot does and follow it.
