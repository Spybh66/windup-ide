# Make the robot say hello

The first thing most programmers do in a new language is make it print a message. Printing is also how you will
find out what your robot is thinking later on.

Find the block that runs once:

```java
public Robot() {
```

Add this line inside it, right after the `{`:

```java
System.out.println("Hello, robot");
```

Read it from the inside out:

- `"Hello, robot"` is a **string**: text, between double quotes.
- `System.out.println( ... )` prints what is between its brackets, then starts a new line.
- The `;` ends the statement, the way a full stop ends a sentence. Java needs it.

Select **Check** when the line is in. The check also builds the project, which finds typing mistakes.
