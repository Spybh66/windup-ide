# The constructor

Each battery has its own voltage, so the voltage has to be handed over when a battery is made. The block that runs
at that moment is the **constructor**.

Add it under [the field][field]:

```java
public Battery(double volts) {
  this.volts = volts;
}
```

A constructor looks like a method with two differences: its name is the name of the class, and it has no return
type, not even `void`.

You know one already. [`public Robot() {`][robot] in `Robot.java` is the constructor of `Robot`. That is why it runs once,
when the robot starts.

Inside this constructor there are two things named `volts`: the parameter in the round brackets, and the field.
`this.volts` means "the field `volts` of this battery". Plain `volts` means the parameter, because it is the nearer
one. So the line copies the value that was handed in into the field, where it stays.

Select **Check**.

```links
field: code src/main/java/first/robot/Battery.java private double volts;
robot: code src/main/java/first/robot/Robot.java public Robot() {
```
