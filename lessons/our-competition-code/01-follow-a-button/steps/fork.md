# Commands that run inside a command

Go to [`aimedShot`][aimed]. It is long, so look at its shape first:

```java
return Command.requiring(drive, shooter, tower, indexer)
    .executing(c -> {
      c.fork( /* turn to the target */ , shooter.setShooterContinuous());
      FeedCommands.feedWhenReady( /* ... */ );
      c.park();
    })
```

`Command.requiring(...)` lists every mechanism the command uses. Your commands began with `this.run`, which uses one
mechanism. A shot needs four.

`c.fork(a, b)` is the part that is not in the KitBot track. **Fork** starts commands and goes straight on to the next
line. Compare it with what you know:

- `c.await(a)` starts a command and waits until it ends.
- `c.fork(a)` starts a command and does not wait.

A forked command does not run forever. It is canceled when the command that forked it ends.

So the shot starts turning the robot and spinning the flywheel, and while both go on, it moves to the next line.
[The choice inside the fork][choice] uses `? :`, which you met in `Constants.java`. It picks how to drive while shooting
at the hub or while passing fuel.

Answer the question, then select **Check**.

```links
aimed: code perry/frc/robot/RobotContainer.java private Command aimedShot()
choice: code perry/frc/robot/RobotContainer.java targeting.shouldFeed.getAsBoolean()
```
