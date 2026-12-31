# Driver Station

The Driver Station panel stands in for the program a drive team runs at an event. It enables and disables the
robot, picks the mode, and sends stick and button input, all to a robot program running in the simulation. It
talks to the program the same way the Simulation GUI does, so the two can be open together.

Start a simulation first. The status bar then shows the robot's state, for example `Disabled`. Select it, or run
**WPILib: Driver Station** from the command palette, to open the panel.

## Robot and mode

- **Teleop**, **Autonomous** and **Test** pick what Enable starts. Changing the mode disables the robot, as on the
  real Driver Station.
- **Enable** and **Disable** do what they say. The panel shows how long the robot has been enabled.
- **E-Stop** stops the robot until the robot program is started again. A new simulation clears it.
- **Alliance station** tells the robot program which alliance and position it has.

## Battery

The panel shows the voltage of the simulated battery, and the lowest it has been since the robot was enabled. Below
6.75 V it says **Brownout** until the voltage is back above 7.25 V, which are the Systemcore's own limits. The robot
program is not told and its motors keep running, unlike on a real robot, and limits the program sets for itself are
not read.

The voltage only moves when the robot program works it out from the current its motors draw, as the KitBot track's
program does. Until then the panel says **Not reported**.

## Fuel on the field

**Put fuel on the field** adds this season's game piece to the simulation, for a robot with the KitBot's two rollers.
Drive into fuel with the intake running to collect it, and launch it at a hub to score. A robot starts with 8 pieces.
The fuel appears once the program reports where the robot is.

AdvantageScope draws it: drag `/FieldFuel/Positions` onto a 3D field, where it is a game piece. `Held`, `ScoredBlue`
and `ScoredRed` beside it are the counts. Shots land when the launcher's speed fits the distance, 3 to 4 meters from
the hub for the KitBot's numbers. It is a simple model: pieces pass through each other, and the robot can drive
through a hub.

## Practice match

**Start a practice match** runs autonomous, a pause of one second with the robot disabled, then teleop, and
disables the robot at the end. The two lengths are in seconds and start at 15 and 135. Set them to your season's
game before you start. The panel shows the time left in the part that is running, and the robot program can read
the same number as its match time.

Enabling, disabling or e-stopping by hand ends a practice match.

## Tunable numbers

A robot program can offer numbers to change while it runs, such as a target speed or a gain. It publishes each
one to NetworkTables under `/Tunables`. The panel lists every such number of the running program with a box
beside it. Type a value and press Enter, and the program reads it on its next loop.

A number set here lasts until the program stops. Put it in the code to keep it.

## Driving from the keyboard

Tick **Use the keyboard as gamepads**, then click anywhere outside a text editor so the keys go to the robot.

The keyboard plays two gamepads: one for the driver and one for an operator.

| Control | Driver, gamepad 0 | Operator, gamepad 1 |
|---|---|---|
| Left stick | W A S D | T F G H |
| Right stick | arrow keys | none |
| Left and right trigger | Q and E | R and Y |
| A B X Y (bottom, right, left, top) | J K U I | Z X C V |
| Left and right bumper | O and P | B and N |
| D-pad up, down, left, right | 1 2 3 4 | 7 8 9 0 |

| Keys | Driver Station |
|---|---|
| Enter | disable |
| Space | e-stop |
| `[` `]` `\` held together | enable |

A key is full stick or nothing. Keys typed into an editor or a text box are left alone, so you can keep editing
code while keyboard driving is on.

## Driving with a controller

Plug in a controller and press any of its buttons: browsers only show a controller to a page after that. The
panel then names each controller beside its gamepad number, counted from 0. While keyboard driving is on, the
driver's keys are gamepad 0, the controllers follow from gamepad 1, and the operator's keys are off.

The D-pad is sent both as buttons and as a POV. Sticks, triggers, bumpers, face buttons and the D-pad arrive in the order WPILib 2027's `Gamepad` class reads
them, so `new Gamepad(0)` works with no mapping step.

Limits:

- Only a controller the browser reports with its standard layout is read. Most Xbox and PlayStation controllers
  are. An unusual one may need the Simulation GUI's own joystick mapping.
- The browser stops reporting input while the tab is hidden. Unplugging the controller sends the robot a resting
  stick.

## Commands

Enabling each mode, disabling, the e-stop, keyboard driving and starting a practice match are also commands, under
**WPILib: Driver Station** in the command palette, so each can be given a keyboard shortcut.
