# What a battery remembers

A battery has a voltage. Add a field for it inside the class, between the `{` and the `}`:

```java
private double volts;
```

A **field** is a variable declared inside a class and outside every method. It lives as long as the thing it
belongs to, and every method of the class can use it.

`private` means only code inside `Battery` may touch this field. Code in `Robot.java` cannot read it and cannot
change it. That is on purpose. A class that keeps its fields to itself can promise that nothing else puts a wrong
value in them.

The field has no first value yet. The next step gives it one.

Select **Check**.
