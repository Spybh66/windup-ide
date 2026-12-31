# The hardware layer of a sensor

The mechanism should not care which kind of sensor is fitted. So the sensor gets the same plan as your rollers:
an interface with inputs, and a class that fills them in.

Select **Add the file for me** for both files, then read them.

`HopperSensorIO.java` is the interface. It has one input, [`full`][full]. `HopperSensorIODigital.java` reads a real
digital input. A **digital input** is a socket that reads true or false and nothing else. The line that matters is
[this one][beam]:

```java
inputs.full = !beam.get();
```

`beam.get()` is true while the eye sees the light, which means there is no fuel in the way. The `!` means "not":
it turns true into false and false into true. The rest of your code can then read `full` naturally.

The rollers have a separate class for the simulator. The sensor does not need one, because the robot library
simulates its own digital inputs. One class works on the real robot and in the simulator.

Select **Check**.

```links
full: code src/main/java/first/robot/subsystems/fuel/HopperSensorIO.java public boolean full = false;
beam: code src/main/java/first/robot/subsystems/fuel/HopperSensorIODigital.java inputs.full = !beam.get();
```
