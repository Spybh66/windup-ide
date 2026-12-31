# Move the class into a package

Sensors get a package of their own. That takes two changes, and the second is easy to forget.

First, move the file:

1. In the file list on the left, right-click the folder `robot` and select **New Folder**.
2. Name the folder `sensors`.
3. Drag `PretendDistanceSensor.java` onto the `sensors` folder.

Second, tell the class where it lives now. Open the moved file and change its first line to:

```java
package first.robot.sensors;
```

The folder is `first/robot/sensors`, so the package is `first.robot.sensors`. The folder and the `package` line
must always agree.

If moving the file does not work in your browser, select **Add the file for me**. It puts a finished copy in the
`sensors` folder. Then delete the old `PretendDistanceSensor.java` from the `robot` folder: right-click it and
select **Delete**.

Select **Check**. `Robot.java` may now show an error, because it can no longer find the class. That is expected.
The next step fixes it. To jump to the line a build error names, hold Ctrl (Cmd on a Mac) and select the file path
in the terminal.
