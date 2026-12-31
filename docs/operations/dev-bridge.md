# Development bridge

The development bridge lets a tool on your own computer drive a running copy of the IDE: Claude Code, or any
script. It is for developing the IDE and lessons, where reading the page through screenshots is slow. It is off
unless the page address asks for it, and it never runs while a lesson is open.

## Use

```sh
pnpm dev-bridge serve
```

This prints a line such as `?devBridge=5179:<token>`. Open the IDE (`pnpm dev`, or a deployed copy) with that added
to its address. The status bar shows "Dev bridge connected". Then, from another terminal:

```sh
pnpm dev-bridge call ping
pnpm dev-bridge call fs.read '{"path":"/workspace/MyRobot/src/main/java/frc/robot/Robot.java"}'
pnpm dev-bridge call vscode.command '{"command":"wpilib.ds.enableTeleop"}'
pnpm dev-bridge call nt.get '{"name":"/SmartDashboard/Speed"}'
```

| Method | Parameters | Result |
| --- | --- | --- |
| `ping` | | page origin, open folder, simulation status |
| `fs.list` | `path` | entries of a workspace folder |
| `fs.delete` | `path` | deletes a file or a folder with everything in it |
| `fs.read` | `path` | the file as text |
| `fs.write` | `path`, `text` | writes the file |
| `vscode.command` | `command`, `args` | runs a workbench command, for example a WPILib build or simulate |
| `vscode.commands` | `filter` | command ids that contain the filter |
| `console.tail` | `chars` | the end of the build and robot output, 4000 characters unless told otherwise |
| `build` | | builds the project, `true` when it succeeded |
| `test` | `tests` | builds and runs the tests, `true` when all passed |
| `config.get` | `key` | a setting's value |
| `config.set` | `key`, `value` | changes a user setting |
| `sim.start` | | builds and starts the simulation without the extension prompt |
| `sim.stop` | | stops the simulation |
| `sim.status` | | `stopped`, `starting` or `running` |
| `sim.snapshot` | | the state of every HAL device |
| `sim.send` | `message` | sends a bridge message to the robot program |
| `nt.topics` | `filter` | NetworkTables topic names and types |
| `nt.get` | `name` | a topic's latest value |
| `nt.set` | `name`, `type`, `value` | publishes a value as a dashboard would, so the robot program reads it |

## How it works, and its limits

`scripts/dev-bridge.mjs serve` listens on 127.0.0.1 only. The page asks it for work with a long poll, runs each
request and posts the result back. `call` hands one request to the server and waits for the answer.

- **The token is the gate.** Every request carries it. It is new for each `serve`, and it is stored in
  `.cache/dev-bridge.json` for `call`. Anything on this computer that can read that file can drive the page.
- **Whoever has the token has the page.** `vscode.command` can run any workbench command and `fs.write` can
  overwrite any project file, including git commands that push with the signed-in account. Use it on your own
  machine with your own projects.
- **Only on your own computer.** The page starts the bridge only when it is served from `localhost`, `127.0.0.1`,
  `[::1]` or a name ending in `.localhost`. The hosted site ignores the address, so a link cannot hand a visitor's
  project to a program on their computer.
- **Never in a lesson.** An address with `lesson=` does not start the bridge, and opening a lesson from the command
  palette stops a running bridge until the page is reloaded. A learner's page cannot be driven from outside.
- **A deployed site needs the browser's permission.** A page from the internet may call 127.0.0.1 only when the
  browser allows it. Chrome asks with a "local network access" prompt. An embedded browser that gives no such
  prompt refuses the calls, and the status bar stays on "Dev bridge waiting". A page from `pnpm dev` is local
  itself and needs no permission.
