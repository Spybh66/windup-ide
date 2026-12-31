# Java you will meet

Open any team's robot code and you find Java that the first two tracks did not need:

```java
.map(ShotPoint::rotationsPerSecond).orElse(0.0)
```

None of it is magic. Each piece is a shorter way to write something you can already write. In this lesson you meet five:
**records**, **lists**, **Optional**, **streams** and **Lombok**.

You use them to build something the robot needs: a table of shots. The launcher turns at 70 rotations per second
wherever the robot stands. That scores from about 3 to 3.5 meters and nowhere else. The table says which speed goes with
which distance. In the next lesson, the shot uses it.
