# Run the code on an old log

A graph shows what the code did. Sometimes the question is what it would have done if it were different.

The log holds the inputs as well as the outputs. On a computer, AdvantageKit can run the robot code again against
a saved log, feeding it those inputs with no robot. The same code makes the same decisions. Change the code, and
it shows what it would have done in that match. This is called **replay**, and it is why every `IO` interface has
an inputs class behind it.

For replay, the program takes the log as its source, and every hardware class does nothing. The handed-out drive
has a `REPLAY` mode for this.

The simulator in your browser does not do replay, and this lesson does not ask you to. There is nothing to type
and nothing to check.
