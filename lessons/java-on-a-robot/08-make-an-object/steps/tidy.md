# Clear out the old code

`Robot.java` still has its own battery code from the earlier lessons. The `Battery` class does that job now, and
two copies of one rule are a trap: one day someone changes one and forgets the other.

Delete four things from `Robot.java`:

- [the call `reportBattery(12.6);`][first]
- the call `reportBattery(11.4);`
- [the whole method `reportBattery`][report], from `public void reportBattery(double volts) {` to its closing `}`
- [the whole method `isLow`][low], from `public boolean isLow(double volts) {` to its closing `}`

Leave `sayReady` and `toSeconds` where they are. The start of the `public Robot()` block now reads:

```java
System.out.println("Hello, robot");
sayReady();
Battery battery = new Battery(11.4);
System.out.println("Main battery low: " + battery.isLow());
Battery spare = new Battery(12.6);
System.out.println("Spare battery low: " + spare.isLow());
```

Select **Check**. If the build fails, count the braces: every `{` needs its `}`. To jump to the line
a build error names, hold Ctrl (Cmd on a Mac) and select the file path in the terminal.

```links
first: code src/main/java/first/robot/Robot.java reportBattery(12.6);
report: code src/main/java/first/robot/Robot.java public void reportBattery(double volts)
low: code src/main/java/first/robot/Robot.java public boolean isLow(double volts)
```
