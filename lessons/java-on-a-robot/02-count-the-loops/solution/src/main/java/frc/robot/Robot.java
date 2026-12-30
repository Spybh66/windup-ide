// The parts of Robot.java this lesson changes, as they read at the end. The rest of the file is the template's.
int loops = 0;

public void robotPeriodic() {
  loops = loops + 1;
  if (loops % 50 == 0) {
    System.out.println("Seconds: " + loops / 50);
  }
}
