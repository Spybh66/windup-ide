# Passing code around

Every value you have handed to a method so far was a number, some text or an object: `reportBattery(11.4)`, [`new
Battery(12.6)`][spare].

Sometimes a method needs to be handed **something to do**. "Run this when the button is pressed." "Call this
whenever you need the stick's position." The method that receives the code decides when to run it, and how often.

Java writes a small piece of code that can be passed around as a **lambda**. The KitBot program is full of them:
every command and every button binding uses one.

In this lesson you will write methods that take code as a parameter, and hand them lambdas.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.

```links
spare: code src/main/java/first/robot/Robot.java new Battery(12.6)
```
