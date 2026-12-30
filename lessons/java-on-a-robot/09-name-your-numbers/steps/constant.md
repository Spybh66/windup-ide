# Your first constant

Open `Battery.java`. Add this line at the top of the class, above the field `volts`:

```java
private static final double LOW_VOLTS = 12.0;
```

Then use the name in `isLow`:

```java
return volts < LOW_VOLTS;
```

The declaration has two new words:

- `final` means the value can never be changed after this line. Java refuses to build code that tries.
- `static` means the value belongs to the class itself, not to one object. A hundred `Battery` objects share the
  one `LOW_VOLTS`. Each still has its own `volts`.

The name is in capital letters, with `_` between the words. That is how Java programmers write the name of a
constant, so a reader can tell one at a glance.

`Robot.java` has had two constants from the start: `DEFAULT_AUTO` and `CUSTOM_AUTO`, near its top. Now you can read
those lines.

Select **Check**.
