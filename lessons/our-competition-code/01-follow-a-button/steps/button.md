# Start at the button

A button is the best place to start, because you know what it should do. Perry's buttons are bound in
`RobotContainer.java`, in [`configureDriverBindings`][bindings].

Most lines there look like yours. [The line for the right trigger][line] is different:

```java
bindShot(controller.rightTrigger(), aimedShot());
```

[`bindShot`][method] is a method of this class. Four buttons shoot in four ways, and each needs the same extra rules, so
the team wrote those rules once. Skip its first lines, and read its last two:

- `.whileTrue(shot)` runs the shot while the button is held. You know this one.
- `.onFalse(stopShooting())` starts a command when the button is let go.

The lines you skipped let only one shot button work at a time. You did not need them to go on. Leaving a detail for
later is a skill: note where it is and follow your trail.

One word has two meanings here. The right trigger is a part of the controller. A `Trigger` in the code is
anything that is true or false.

On line 1 of `my-trace.txt`, write the name of the method that makes the shot's command. Then answer the question and
select **Check**.

```links
bindings: code perry/frc/robot/RobotContainer.java private void configureDriverBindings()
line: code perry/frc/robot/RobotContainer.java bindShot(controller.rightTrigger(), aimedShot());
method: code perry/frc/robot/RobotContainer.java private void bindShot(Trigger button, Command shot)
```
