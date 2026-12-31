# Lombok: code you do not write

Some lines are in every file and say nothing. `private ShotTable() {}` is one. It only stops people from making a
`ShotTable` object, which would be pointless.

**Lombok** is a tool that writes such lines when the project builds. You ask for them with an **annotation**, a word with
`@` in front. You have used annotations before: `@Override` and `@AutoLog`.

In `ShotTable.java`, delete the constructor. Add two imports after the one for `Optional`:

```java
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
```

Then put this between the comment of the class and `public final class ShotTable {`:

```java
@NoArgsConstructor(access = AccessLevel.PRIVATE)
```

It means: write a constructor with no arguments, and make it private.

The one you will see most often is `@Getter`. Above a field, it writes a method that returns the field. So
[`@Getter` above `name`][getter] in the library gives every actuator a method `getName()`, though no file has it.

That is worth remembering. When you search for a method and it is not there, look for a field with that name and a
`@Getter`.

```links
getter: code src/main/java/frc/lib/actuators/Actuator.java @Getter
```
