# Why numbers get names

Look at [this line][line] of `Battery.java`:

```java
return volts < 12.0;
```

What is 12.0? You know, because you wrote it. Someone who opens the file next season has to guess.

A bare number in the middle of the code says nothing about what it is for. When the same number is typed in three
places and has to change, one of the three gets missed.

So programmers give such a number a name, once, in one place. A named value that never changes is called a
**constant**.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.

```links
line: code src/main/java/first/robot/Battery.java return volts < 12.0;
```
