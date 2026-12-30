# Return yes or no

Add this method after the `}` that ends `reportBattery`:

```java
public boolean isLow(double volts) {
  return volts < 12.0;
}
```

Two things are new:

- Where `void` stood, there is now `boolean`. That is the **return type**: the type of the value the method gives
  back.
- `return` ends the method and hands back the value written after it. Here that is the answer of the comparison.

A method with a return type must reach a `return` with a value of that type. A `void` method needs no `return`.

Select **Check**.
