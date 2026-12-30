# Clear out the old code

`Robot.java` still has its own battery code from the earlier lessons. The `Battery` class does that job now, and
two copies of one rule are a trap: one day someone changes one and forgets the other.

Delete four things from `Robot.java`:

- the call `reportBattery(12.6);`
- the call `reportBattery(11.4);`
- the whole method `reportBattery`, from `public void reportBattery(double volts) {` to its closing `}`
- the whole method `isLow`, from `public boolean isLow(double volts) {` to its closing `}`

Leave `sayReady` and `toSeconds` where they are. The start of the `public Robot()` block now reads:

```java
System.out.println("Hello, robot");
sayReady();
Battery battery = new Battery(11.4);
System.out.println("Main battery low: " + battery.isLow());
Battery spare = new Battery(12.6);
System.out.println("Spare battery low: " + spare.isLow());
```

Select **Check**. If the build fails, count the braces: every `{` needs its `}`.
