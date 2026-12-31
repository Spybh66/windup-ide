# A class of constants

`LOW_VOLTS` is `private`, because only `Battery` needs it. Some numbers are needed by several files. Those go in a
class that holds nothing else.

Select **Add the file for me**. `Constants.java` opens, with an empty class in it. Add this line inside the class:

```java
public static final double LOOPS_PER_SECOND = 50.0;
```

It is `public`, so every file of the program may read it. That is safe for a constant: `final` makes sure nobody
can change it.

The value is written `50.0` and its type is `double`, so a division by it keeps its decimals.

Select **Check**.
