# A port that knows its bus

The library wants more than a CAN ID. A robot can have several CAN buses, so a port is an ID **and** the name of a bus.
[`Device.CAN`][can] holds both.

In `Ports.java`, add this import under the `package` line:

```java
import frc.lib.util.Device;
```

Then change the two motors. The hopper sensor stays a plain number.

```java
public static final Device.CAN LAUNCHER = new Device.CAN(15, Device.ONBOARD_CAN_BUS);
public static final Device.CAN FEEDER = new Device.CAN(16, Device.ONBOARD_CAN_BUS);
```

`Device.CAN` also remembers every ID it was given. Use one twice on the same bus, and the program stops when it starts
and tells you which. That is better than two motors that answer to one name.

The project does not build until `FuelConstants.java` uses the ports in the way of the next steps, so **Check** only
reads the file.

```links
can: code src/main/java/frc/lib/util/Device.java final record CAN(int id, String bus)
```
