package first.robot;

/** The CAN ID of every motor controller. Each ID is set on the device itself and must match here. */
public final class Ports {
  private Ports() {}

  public static final int LEFT_LEADER = 1;
  public static final int LEFT_FOLLOWER = 2;
  public static final int RIGHT_LEADER = 3;
  public static final int RIGHT_FOLLOWER = 4;
  public static final int LAUNCHER = 5;
  public static final int FEEDER = 6;
}
