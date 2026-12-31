# Code that gives back a number

Some code is passed along so that it can be **asked for a value** later. The type for "code that takes nothing and
gives back a `double`" is `DoubleSupplier`. Its one method is `getAsDouble()`.

`DoubleSupplier` is in another package, so it needs an import. Add this line with the other `import` lines at the
top of `Robot.java`:

```java
import java.util.function.DoubleSupplier;
```

Then add this method after the `}` that ends `runTwice`:

```java
public void printReading(String label, DoubleSupplier reading) {
  System.out.println(label + ": " + reading.getAsDouble());
}
```

It has two parameters, with a comma between them: some text, and code that supplies a number.
`reading.getAsDouble()` runs that code and gets its number.

`Runnable` needed no import. It is in the package `java.lang`, which every Java file can use without one, as it can
use `String` and `System`.

Select **Check**.
