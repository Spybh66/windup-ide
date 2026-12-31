# Your first constant

Open `Battery.java`. Add this line at the top of the class, above [the field `volts`][field]:

```java
private static final double LOW_VOLTS = 12.0;
```

Then use the name in [`isLow`][low]:

```java
return volts < LOW_VOLTS;
```

The declaration has two new words:

- `final` means the value can never be changed after this line. Java refuses to build code that tries.
- `static` means the value belongs to the class itself, not to one object. A hundred `Battery` objects share the
  one `LOW_VOLTS`. Each still has its own `volts`.

The name is in capital letters, with `_` between the words. That is how Java programmers write the name of a
constant, so a reader can tell one at a glance.

`Robot.java` has had two constants from the start: [`DEFAULT_AUTO`][auto] and `CUSTOM_AUTO`, near its top. Now you can read
those lines.

Select **Check**.

```links
field: code src/main/java/first/robot/Battery.java private double volts;
low: code src/main/java/first/robot/Battery.java public boolean isLow()
auto: code src/main/java/first/robot/Robot.java private static final String DEFAULT_AUTO
```
