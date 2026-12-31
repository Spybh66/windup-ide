# Pick with switch

Open `Robot.java`. Find the line

```java
DistanceSensor sensor = new RealDistanceSensor();
```

and put these lines in its place:

```java
DistanceSensor sensor =
    switch (Constants.SENSOR_KIND) {
      case "real" -> new RealDistanceSensor();
      default -> new PretendDistanceSensor();
    };
```

It is still one statement: `DistanceSensor sensor = ... ;`. What is new is the part between the `=` and the last
`;`.

- `switch ( ... )` looks at the value in its round brackets.
- Each `case` names one value. After the `->` comes the result for that value.
- `default` is the result for every value that no `case` names.

So when `SENSOR_KIND` is `"real"`, `sensor` gets a `RealDistanceSensor`. For anything else it gets the pretend one.

An `if` with an `else` could do this too. A `switch` stays readable when there are three, four or ten choices.

Select **Simulate**. The setting is `"pretend"`, so the terminal shows `Distance: 2.5 meters`. Select **Check**.
