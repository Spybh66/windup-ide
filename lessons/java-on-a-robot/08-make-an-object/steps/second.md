# A second object

The robot has a spare battery. Make a second object from the same class, under the lines you just wrote:

```java
Battery spare = new Battery(12.6);
System.out.println("Spare battery low: " + spare.isLow());
```

`battery` and `spare` are two objects. Each has its own `volts`. The method is the same code, and it gives a
different answer for each object, because each one looks at its own field.

Select **Simulate**. The terminal shows:

```
Main battery low: true
Spare battery low: false
```

Select **Check**.
