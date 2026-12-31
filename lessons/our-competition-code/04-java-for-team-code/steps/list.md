# Lists: many of one kind

A table is many shots in a row. A **list** holds any number of things in order. Select **Add the file for me** to get
`ShotTable.java`, and put this inside the class, under the constructor:

```java
public static final List<ShotPoint> POINTS =
    List.of(
        new ShotPoint(2.5, 65.0),
        new ShotPoint(3.0, 69.0),
        new ShotPoint(3.5, 73.0),
        new ShotPoint(4.0, 78.0),
        new ShotPoint(4.5, 81.5),
        new ShotPoint(5.0, 85.0));
```

`List<ShotPoint>` reads as "a list of shot points". The part in `< >` says what is in the list, so Java stops you when
you put something else in. You have seen the same signs in `FlywheelActuator<TalonFXConfiguration>`. This is called
**generics**.

`List.of(...)` makes a list that cannot change.

These speeds were found by trying them in this simulator. A team does the same with the real robot: drive to a distance,
change the speed until the fuel goes in, and write down both numbers.
