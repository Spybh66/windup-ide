# Where things are

Before you open a method, look at the folders. Open `perry` in the Explorer:

- `frc/robot` is code for this one robot. `RobotContainer.java` and `Ports.java` have the same jobs as yours.
- `frc/robot/subsystems` has a folder for each mechanism. You see `tower` and `shooter` here. The whole program also
  has the drive, the indexer, the intake and the cameras.
- `frc/robot/commands` has commands that use more than one mechanism.
- `frc/lib` is code that works on any robot. It is the team library your KitBot's drive is built on.

So a file's folder tells you a lot before you read a line of it. Our team keeps the same layout from robot to robot.

`Ports.java` is open. Each line gives one device a name and a CAN ID, as your `Ports` class does.

Answer the question, then select **Check**.
