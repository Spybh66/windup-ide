# Nobody needs a Constants object

`Constants` is a class, so `new Constants()` would make an object from it. That object would be useless: everything
in the class is `static` and is reached through the class name.

A constructor can be `private`, like a field. Then no code outside the class can call it, and so no code outside
the class can write `new Constants()`.

Open `Constants.java` and add this line under the constant, before the last `}`:

```java
private Constants() {}
```

It is a constructor with no parameters and an empty body. Its only job is to be `private`.

The KitBot program has several classes of constants, and each one has a line like this.

Select **Check**.
