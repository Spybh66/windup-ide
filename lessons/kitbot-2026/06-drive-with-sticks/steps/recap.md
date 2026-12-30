# What you learned

The KitBot drives. You used:

- **Tank steering**: two sides, each with its own voltage.
- **Supplier**: an object that gives a value each time it is asked. `() -> value` writes one as a lambda.
- **`while (true)`**: a loop that repeats until the command is canceled.
- **`c.yield()`**: stop here for this loop of the robot, and carry on from here on the next one.
- **Default command**: what a mechanism does when no other command is using it.
- **Arcade arithmetic**: left is forward minus turn, right is forward plus turn.

The motors turn, and the simulator shows two voltages. Next, you will see the robot move across a field.
