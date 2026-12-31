# What a battery can do

Add a method under the constructor, before the last `}` of the class:

```java
public boolean isLow() {
  return volts < 12.0;
}
```

It is nearly [the `isLow` you wrote][old] in `Robot.java`, with one difference: it has no parameter. It does not need one.
The battery already remembers its voltage in [the field `volts`][field], and its methods can read that field.

That is the point of a class. The value and the code that works on it are kept together.

The method is `public`, so code in other files may call it. The field is `private`, so they can ask whether the
battery is low and cannot change its voltage.

Select **Check**. Nothing uses the class yet. The next lesson does.

```links
old: code src/main/java/first/robot/Robot.java public boolean isLow(double volts)
field: code src/main/java/first/robot/Battery.java private double volts;
```
