# Motor IDs

The robot's motor controllers are wired together on a cable called a **CAN bus**. Each device has an ID number so
the program can tell them apart. The ID is set on the device, and the code must use the same one.

The swerve drive uses 13 IDs between 1 and 14: two motors and a sensor in each of the four modules, and one more
sensor for the whole robot. They are set in the handed-out code. To see them all, open the **Robot Map** section of
the Explorer and look under **Ports in use**.

The fuel motors are yours. Select **Add the file for me**. `Ports.java` opens, with the [launcher's ID][launcher] in
it. The drawing marks that motor on the robot.

```visual robot-3d
description: The KitBot with its launcher motor marked. The text below the model shows the port that your code gives the chosen part.
part: launcher-motor
```

Add the feeder at the end of the class, before the last `}`:

```java
public static final int FEEDER = 16;
```

Then choose the [feeder motor][feeder] in the drawing. Its port is 16, read from the line you wrote.

When a motor is moved to another ID on the real robot, this file is the only one that has to change.

Both files have a line such as [`private Ports() {}`][private]. It stops anyone from making a `Ports` object,
because a class that only holds constants never needs one.

```links
launcher: code src/main/java/first/robot/Ports.java public static final int LAUNCHER = 15;
feeder: part feeder-motor
private: code src/main/java/first/robot/Ports.java private Ports() {}
```
