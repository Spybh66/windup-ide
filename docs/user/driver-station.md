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

Tick **Use the keyboard as a gamepad**, then click anywhere outside a text editor so the keys go to the robot.

| Keys | Gamepad |
|---|---|
| W A S D | left stick |
| Arrow keys | right stick |
| Q and E | left and right trigger |
| J K U I | the A B X Y buttons (bottom, right, left, top) |
| O and P | left and right bumper |
| Enter | disable |
| Space | e-stop |
| `[` `]` `\` held together | enable |

A key is full stick or nothing. Keys typed into an editor or a text box are left alone, so you can keep editing
code while keyboard driving is on.

## Driving with a controller

Plug in a controller and press any of its buttons: browsers only show a controller to a page after that. The
panel then names the controller. It is joystick 0. While keyboard driving is on, the keyboard is joystick 0 and
the controller is joystick 1.

Sticks, triggers, bumpers, face buttons and the D-pad arrive in the order WPILib 2027's `Gamepad` class reads
them, so `new Gamepad(0)` works with no mapping step.

Limits:

- Only a controller the browser reports with its standard layout is read. Most Xbox and PlayStation controllers
  are. An unusual one may need the Simulation GUI's own joystick mapping.
- Only the first controller is read.
- The browser stops reporting input while the tab is hidden. Unplugging the controller sends the robot a resting
  stick.

## Commands

Enabling each mode, disabling, the e-stop, keyboard driving and starting a practice match are also commands, under
**WPILib: Driver Station** in the command palette, so each can be given a keyboard shortcut.
