# Park, cancel, name

Three parts of that method are new.

```java
c.park();
```

A motor keeps doing the last thing it was told. After the two `setVolts` lines there is nothing left to do except
wait. `c.park()` waits for good. The command stays alive, with the rollers turning, until something stops it.

```java
.whenCanceled(this::stop)
```

Stopping a command from outside is called **canceling** it. `whenCanceled` says what to do when that happens.
`this::stop` is a short way to hand over a method that already exists: "when canceled, call my `stop` method".
Without it the rollers would keep turning after the command was gone.

```java
.named("Intake")
```

Every command has a name. It shows up in the log, so you can see which command a mechanism was running at any
moment.

The dots chain one call onto the result of the one before: make the command, then add the cancel step, then name
it.
