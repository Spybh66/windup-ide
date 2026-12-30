# The Fuel mechanism

Select both **Add the file for me** buttons. Two files join `RollerIO.java` in the `fuel` folder.

`FuelConstants.java` holds the fuel mechanism's numbers: how many volts each roller gets for each job. At the
bottom is a method named `get` that builds the mechanism. A later lesson comes back to it.

`Fuel.java` is the mechanism. Read it from the top:

- `public class Fuel implements Mechanism` says this class keeps the promises of a mechanism.
- `launcher` and `feeder` are its two rollers. Each is a `RollerIO`, so each can be a simulated roller or a real
  one.
- `public Fuel(RollerIO launcher, RollerIO feeder)` is the **constructor**: the block that runs when a `Fuel`
  object is made with `new`. The two rollers are handed in as parameters.
- `periodic` runs every loop. It reads both rollers' inputs and logs them.
- `stop` sets both rollers to 0 volts.

`stop` and `periodic` are marked `private`. Only code inside `Fuel` can call them. The rest of the program will
work with the fuel mechanism through commands and nothing else.
