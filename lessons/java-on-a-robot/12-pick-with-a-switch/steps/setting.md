# A setting in Constants

Open `Constants.java`. Add this line under [`LOOPS_PER_SECOND`][loops], above [the `private` constructor][constructor]:

```java
public static final String SENSOR_KIND = "pretend";
```

You have written strings since the first lesson: text between double quotes. `String` is the type of a variable
that holds one. It starts with a capital letter because `String` is a class.

The setting has two meaningful values for now: `"pretend"` and `"real"`.

Select **Check**.

```links
loops: code src/main/java/first/robot/Constants.java public static final double LOOPS_PER_SECOND
constructor: code src/main/java/first/robot/Constants.java private Constants() {}
```
