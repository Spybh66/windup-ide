# Hand a value to a method

The battery check only works on [the one number typed above it][number]. A method can take a value as input, so the same
check can work on any battery. An input of a method is called a **parameter**.

Add this method after the `}` that ends [`sayReady`][ready]:

```java
public void reportBattery(double volts) {
  System.out.println("Battery: " + volts + " volts");
  if (volts < 12.0) {
    System.out.println("Charge the battery");
  } else {
    System.out.println("Battery is good");
  }
}
```

`double volts` in the round brackets declares the parameter: a type and a name, like a variable. Inside the body,
`volts` holds whatever value the call hands in.

The comparison `volts < 12.0` is written straight into the `if`. That does the same as storing the answer in a
`boolean` variable first.

Now use the method. In the `public Robot()` block, delete the old battery lines, from `double batteryVolts = 12.6;`
down to the `}` that closes the `else` block. Put one call in their place. The end of the block reads:

```java
  System.out.println("Hello, robot");
  sayReady();
  reportBattery(12.6);
}
```

The call puts 12.6 into `volts` and runs the body.

Select **Simulate**. The terminal shows `Battery: 12.6 volts` and `Battery is good`. Select **Check**.

```links
number: code src/main/java/first/robot/Robot.java double batteryVolts = 12.6;
ready: code src/main/java/first/robot/Robot.java public void sayReady()
```
