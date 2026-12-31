# Make an object with new

Open `Robot.java`. In the `public Robot()` block, add this line under [the second `reportBattery` call][second]:

```java
Battery battery = new Battery(11.4);
```

Read it from the right:

- `new Battery(11.4)` makes an object from the class `Battery`. It runs [the constructor you wrote][build], with `volts` set
  to 11.4.
- `Battery battery` declares a variable. Its type is not `int` or `double`. It is `Battery`: the type of a variable
  that holds an object is the object's class.
- The `=` puts the new object in the variable.

The class is `Battery` with a capital letter, and the variable is `battery` with a small one. To Java those are two
different names.

Select **Check**.

```links
second: code src/main/java/first/robot/Robot.java reportBattery(11.4);
build: code src/main/java/first/robot/Battery.java public Battery(double volts)
```
