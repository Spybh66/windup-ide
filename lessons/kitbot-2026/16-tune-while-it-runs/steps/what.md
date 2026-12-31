# A build for every guess

Picking good numbers for a launcher takes many small tries. With a constant, each try is an edit, a build and a
restart. On a real robot that is a minute or more each time.

A **tunable number** is a number you can change from your laptop while the robot runs. The team's code comes
with a class for it, [`LoggedTunableNumber`][class]. Each one has a name, a starting value, and a method `get()`
that gives the value it has at this moment.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.

```links
class: code src/main/java/frc/lib/util/LoggedTunableNumber.java public class LoggedTunableNumber
```
