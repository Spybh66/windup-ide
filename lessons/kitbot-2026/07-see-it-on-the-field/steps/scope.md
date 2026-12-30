# See it in AdvantageScope

**AdvantageScope** is a program for looking at a robot's log. It can draw a logged pose on a model of the field.
This IDE has it built in.

To have it open when a simulation starts, open the settings of the IDE, search for `wpilib.simView`, and pick
`both`. That opens AdvantageScope and the Simulation GUI together.

Start the simulation again. In AdvantageScope:

1. Find your output in the list on the left. Outputs are in the folder `RealOutputs`, then `Drive`. If the list
   has a folder named `AdvantageKit`, look inside it.
2. Add a **3D Field** tab.
3. Drag `Pose` from the list onto the tab.
4. In the tab's settings, choose the **2026 Field** and the **2026 KitBot** robot model.

Enable the robot and drive with **W**, **S** and the arrow keys. The model moves the way your code says the robot
moves.

There is nothing to check on this step. Select **Next** when you have seen it, or if you want to come back to it
later.
