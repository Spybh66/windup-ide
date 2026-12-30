# See it in AdvantageScope

**AdvantageScope** is a program for looking at a robot's log. It can draw a logged pose on a model of the field.
This IDE has it built in.

To have it open when a simulation starts, open the settings of the IDE, search for `wpilib.simView`, and pick
`both`. That opens AdvantageScope and the Simulation GUI together.

Start the simulation again. In AdvantageScope:

1. Add a **3D Field** tab.
2. In the list on the left, find `EstimatedPose`. It is in the folder `RealOutputs`, then `Odometry`. If the list
   has a folder named `AdvantageKit`, look inside it.
3. Drag `EstimatedPose` onto the tab, and choose the **2026 Field** in the tab's settings.

Enable the robot and drive with **W A S D** and the arrow keys. The robot on the field moves the way the drive
code says it moves.

AdvantageScope also has a **Swerve** tab. Drag `Measured` from the folder `SwerveStates` onto it to see which
way each of the four wheels points and how fast it spins.

There is nothing to check on this step. Select **Next** when you have seen it, or if you want to come back to it
later.
