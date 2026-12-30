# A job with more than one step

The intake command does one thing: start two rollers and wait. Launching fuel takes steps, in order:

1. Spin the launcher roller up to speed. A roller that is still speeding up throws fuel short.
2. While that happens, turn the feeder backward, to hold the fuel away from the launcher.
3. After one second, turn the feeder forward. It pushes fuel into the spinning launcher.
4. Keep going until the driver lets go.

In this lesson you will write that as one command.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
