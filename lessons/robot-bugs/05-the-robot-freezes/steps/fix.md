# Let the round end

`teleopPeriodic` is called again and again already, so it needs no loop of its own to do something "while" a button
is held. It only has to decide what to do in this round.

Change the code so that the round always ends. Then try it:

1. Select **Simulate**, then **Enable teleop**.
2. Select **Use the keyboard as a gamepad**.
3. Click on this text. Hold **P** for a second and let go.
4. Hold **W** for a second and let go.
5. Select **Check**.

Do them in this order: driving **after** launching is what did not work.
