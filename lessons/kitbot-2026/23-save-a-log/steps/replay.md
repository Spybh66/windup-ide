# Run the code on an old log

A graph shows what the code did. Sometimes the question is what it would have done if it were different.

The log holds the inputs as well as the outputs. On a computer, AdvantageKit can run the robot code again against
a saved log, feeding it those inputs with no robot. The same code makes the same decisions. Change the code, and
it shows what it would have done in that match. This is called **replay**, and it is why every `IO` interface has
an [inputs class][inputs] behind it.

For replay, the program takes the log as its source, and every hardware class does nothing. The handed-out drive
has a [`REPLAY` mode][replay] for this.

The simulator in your browser does not do replay, and this lesson does not ask you to. There is nothing to type.
Answer the question below, then select **Check**.

```links
inputs: code src/main/java/first/robot/subsystems/fuel/RollerIO.java class RollerInputs {
replay: code src/main/java/frc/robot/subsystems/drive/DriveConstants.java case REPLAY ->
```
