# Nothing takes it away

Do step 4 again, and while you hold **P**, press **O** for the intake. The shot ends. Both commands want the fuel
mechanism, and the last one to ask gets it.

A shot should win. In `ShotCommands.java`, add this under the constructor:

```java
/** One more than every other command, so no other button can end a shot that has started. */
public static final int SHOT_PRIORITY = Command.DEFAULT_PRIORITY + 1;
```

Then add a line at the end of `aimedShot`, above `.named("Aimed Shot")`:

```java
.withPriority(SHOT_PRIORITY)
```

A command cannot take a mechanism from one with a higher priority. The commands inside the shot count as part of it, so
they have its priority too.

Simulate again and try **O** during a shot. Nothing happens.

Use priorities rarely. With five different numbers, nobody knows which button wins.
