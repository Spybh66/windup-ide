# A trigger for the launcher

`launcherAtSpeed` is a private method, so only `Fuel` can ask it. The shot needs to ask as well.

You could make the method public. Teams make it a **trigger**, because a trigger can be joined with others, bound to a
command, and waited for.

In `Fuel.java`, add the import, after the one for `Scheduler`:

```java
import org.wpilib.command3.Trigger;
```

Then add this field under the line of `state`:

```java
/** True while the launcher is close enough to its speed to launch well. */
public final Trigger launcherReady = new Trigger(this::launcherAtSpeed);
```

`this::launcherAtSpeed` hands over the method itself and not its answer. The trigger asks it once every loop.

It is `public`, so other classes can use it, and `final`, so none of them can replace it.
