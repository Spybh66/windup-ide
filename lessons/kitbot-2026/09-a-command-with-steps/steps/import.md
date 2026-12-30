# A length of time

The command has to wait for one second. The robot library does not take a bare number for a time, because a bare
`1.0` could be seconds or milliseconds. It takes a value that carries its unit: `Seconds.of(1.0)`.

`Seconds` lives in a class named `Units`. Add this line to `Fuel.java`, after the `package` line and before the
other imports, with an empty line under it:

```java
import static org.wpilib.units.Units.Seconds;
```

An ordinary `import` brings in a class. An `import static` brings in one thing from inside a class, so the file
can write `Seconds` and not `Units.Seconds`.
