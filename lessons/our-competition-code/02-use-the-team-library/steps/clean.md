# Delete what you do not need

Three files have no users left. In the file list on the left, open `subsystems/fuel`, right-click each of these and
select **Delete**:

- `RollerIO.java`
- `RollerIOSim.java`
- `RollerIOTalonFX.java`

You can delete your own code without worry when something better does its job. Old code that nothing uses only misleads
the next reader. With Git you could always get it back, which is what the Git track is about.

Keep `HopperSensorIO`. It is a sensor and not a motor, so the library's actuators do not cover it.

Answer the question, then select **Check** to see that the project still builds.
