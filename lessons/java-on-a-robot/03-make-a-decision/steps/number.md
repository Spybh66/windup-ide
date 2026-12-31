# A number with a decimal point

An `int` holds whole numbers only. A voltage such as 11.4 needs a type that keeps the part after the point. That
type is `double`.

Find the block that runs once, `public Robot() {`. Add this line at the end of the block, under the line that
prints `Hello, robot`:

```java
double batteryVolts = 11.4;
```

It is a declaration like `int loops = 0;`: a type, a name and a first value.

There is one difference. `loops` was declared outside every block, and this variable is declared **inside** one. A
variable made inside a block belongs to that block. Code in other blocks cannot use it, and it is gone when the
block ends. That is fine here, because only this block needs it.

Select **Check**.
