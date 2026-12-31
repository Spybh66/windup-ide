# Write the interface

Select **Add the file for me**. `DistanceSensor.java` opens. It is in the `sensors` folder, next to the pretend
sensor:

```java
public interface DistanceSensor {
}
```

It says `interface` where a class says `class`. Add one line between the `{` and the `}`:

```java
double getMeters();
```

That is a method with no body. There is a `;` where the `{ ... }` would be. The line is a promise: "whatever calls
itself a `DistanceSensor` has a method `getMeters` that returns a `double`". How the distance is found is not the
interface's business.

The methods of an interface are always `public`, so the word may be left out.

Select **Check**.
