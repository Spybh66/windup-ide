# A class of constants

Select **Add the file for me**. A file named `Constants.java` appears next to `Robot.java` and opens.

Look at this line in it:

```java
public static final double LOOP_PERIOD_SECONDS = 0.02;
```

It is a variable declaration, like `int loops = 0;`, with a few more words:

- `double` is the type for a number with a decimal point. `int` only holds whole numbers.
- `final` means the value can never be changed after this line.
- `static` means the value belongs to the class itself. No object has to be made to use it.
- `public` means code in any other file may read it.

The name is in capital letters with `_` between the words. That is how Java programmers write the name of a
constant, so a reader can tell one at a glance.

Your turn. The driver's controller plugs into port 0. Add this line at the end of the class, before the last `}`:

```java
public static final int DRIVER_PORT = 0;
```

The file also has `Mode` and `CURRENT_MODE`. They record whether the code is running on a real robot or in the
simulator. A later lesson uses them.
