# One method, many calls

A method is written once and can be called as often as you like, with a different value each time.

Add a second call under the first:

```java
reportBattery(12.6);
reportBattery(11.4);
```

Select **Simulate**. The terminal shows both reports:

```
Battery: 12.6 volts
Battery is good
Battery: 11.4 volts
Charge the battery
```

The body ran twice. The first time `volts` was 12.6, the second time 11.4. If the low voltage limit ever changes,
there is one place to change it.

Select **Check**.
