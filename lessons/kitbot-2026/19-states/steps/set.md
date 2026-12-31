# Each command sets its state

The variable says `IDLE` whatever the robot does, because nothing changes it. Each command knows what it is for,
so each command sets the state when it starts.

In `Fuel.java`, add one line at the top of the block of each command, just after `c -> {` and before the other
lines.

In `intake`:

```java
state = State.INTAKING;
```

In `eject`:

```java
state = State.EJECTING;
```

In `spinUp`:

```java
state = State.READY;
```

In `launch`:

```java
state = State.LAUNCHING;
```

The line has to be inside the lambda. The code inside runs when the command runs. The code outside runs when the
command is built, which is once, when the robot turns on.

Read your four lines again and match each name to its command. Then select **Check**.
