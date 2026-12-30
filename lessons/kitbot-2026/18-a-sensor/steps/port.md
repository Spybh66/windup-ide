# Where it is plugged in

The code has to know which socket the sensor's wire goes into. Those numbers belong in `Ports.java`, with the
rest of the wiring.

Add this to `Ports.java`, under the two CAN IDs and before the last `}`:

```java
/** The digital input the hopper sensor is plugged into. Digital inputs count from 0 and are not CAN IDs. */
public static final int HOPPER_SENSOR = 0;
```

Digital inputs are sockets on the robot controller, the computer that runs your code. They are numbered from 0.

They have nothing to do with CAN IDs. The launcher's CAN ID and the sensor's input number are two separate lists,
so the same number can appear in both without a clash.

Select **Check**.
