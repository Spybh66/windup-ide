# Open it in AdvantageScope

The file is only useful once you can see what is in it.

In the file tree, open the `logs` folder, right click the file and select **Open in AdvantageScope**.
AdvantageScope opens with the file loaded. Its title shows the name of the file, and the list on the left shows
how many fields the log holds and how many seconds it covers.

A log from a real robot opens the same way: put the file in the `logs` folder, or drag it onto AdvantageScope.

Then use the log. Add a line graph tab and drag on `Fuel/Launcher/VelocityRotationsPerSecond` and
`RealOutputs/Fuel/LauncherTarget`. Add a **3D Field** tab and drag on `RealOutputs/Odometry/EstimatedPose`. In
a saved log the names have no `AdvantageKit` folder in front of them.

Drag along the time line, and the robot on the field drives your run again.

Exercise: using only the file, find how long the launcher took to get to speed. Read the time when the target
jumps to 70, then the time when the measured speed gets there, and subtract.

Then answer the question below, which is about a log from another robot, and select **Check**.
