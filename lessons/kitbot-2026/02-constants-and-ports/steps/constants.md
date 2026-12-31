# A class of constants

`Constants.java` came with the project. It is open in the editor. Look at [this line][loop]:

```java
public static final double LOOP_PERIOD_SECONDS = 0.02;
```

It is a variable declaration with a few more words:

- `double` is the type for a number with a decimal point.
- `final` means the value can never be changed after this line.
- `static` means the value belongs to the class itself. No object has to be made to use it.
- `public` means code in any other file may read it.

The name is in capital letters with `_` between the words. That is how Java programmers write the name of a
constant, so a reader can tell one at a glance.

Your turn. The driver's controller plugs into port 0. Add these two lines at the end of the class, before the
last `}`:

```java
/** The driver's controller is plugged into port 0 of the Driver Station. */
public static final int DRIVER_PORT = 0;
```

The first line is a comment that says what the constant is for. A comment that starts with `/**` belongs to the
line under it.

The file also has [`Mode`][mode] and [`CURRENT_MODE`][current]. They record whether the code is running on a real
robot or in the simulator. The last lesson of this track comes back to them.

```links
loop: code src/main/java/first/robot/Constants.java public static final double LOOP_PERIOD_SECONDS = 0.02;
mode: code src/main/java/first/robot/Constants.java public enum Mode {
current: code src/main/java/first/robot/Constants.java public static final Mode CURRENT_MODE
```
