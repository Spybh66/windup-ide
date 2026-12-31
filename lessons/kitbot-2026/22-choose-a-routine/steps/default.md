# With nobody choosing

In a hurry, somebody will forget to choose. The robot should still do something sensible then, so test that case
first.

1. Select **Simulate**, and change nothing.
2. Select **Enable autonomous**.
3. Wait about eight seconds, then select **Check**.

The number is 1, so the [`default` line][default] picks the routine. `Auto/Chosen` reads `Drive And Launch`.

```links
default: code src/main/java/first/robot/RobotContainer.java default -> driveAndLaunch();
```
