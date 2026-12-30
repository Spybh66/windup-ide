# Too many files in one folder

`Robot.java`, `Battery.java` and `Constants.java` sit side by side in one folder. A real robot program has dozens
of files. In one folder, nobody would find anything.

Java sorts classes into **packages**. A package is a folder of classes that belong together: one for the drive, one
for the fuel rollers, one for sensors.

A package does two jobs:

- It keeps related files together.
- It makes a class's full name longer, so two classes with the same short name in different packages do not clash.

In this lesson the robot gets a distance sensor class, and you will move it into a package of its own.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
