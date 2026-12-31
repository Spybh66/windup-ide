# Writing lessons

A lesson walks a learner through changing a robot project, one step at a time, and checks each step by looking at
what the learner's code does. This page is for the people who write lessons. No TypeScript is needed: a lesson is
one JSON file and a few Markdown files.

## Where things go

```
lessons/
  <track>/
    track.json                  the track's title and the order of its lessons
    <NN-lesson-folder>/
      lesson.json               the steps, their checks, hints and buttons
      steps/<step>.md           the text of each step
      solution/<project path>   the code a learner ends the lesson with
      starter/<file>            files an `add` button copies into the project
      checkpoint/<project path> whole files as they stand when the lesson starts
```

A new lesson appears in the IDE once its folder is listed in `track.json`.

## lesson.json

```json
{
  "id": "count-the-loops",
  "title": "Variables: count the loops",
  "version": 1,
  "template": "Timed Robot",
  "prerequisites": ["hello-robot"],
  "steps": [
    { "id": "why", "title": "Why a robot needs memory", "text": "steps/why.md" },
    {
      "id": "declare",
      "title": "Make a variable",
      "text": "steps/declare.md",
      "hints": ["The first hint.", "A stronger hint."],
      "actions": [{ "type": "open", "file": "src/main/java/first/robot/Robot.java" }],
      "checks": [{ "type": "compiles" }]
    }
  ]
}
```

- `id` is lowercase words joined by hyphens. It is the lesson's address (`?lesson=count-the-loops`) and the key of the
  learner's stored progress, so do not change it once learners have used the lesson.
- Raise `version` when steps are added, removed or reordered. Learners keep the steps they passed and are put on
  the first step they have not.
- `template` names the WPILib project template the lesson expects. The view offers to create it when no project is
  open.
- A step with no `checks` is reading only. A step with checks lets the learner go on only when all of them pass.

## Step text

Each step is a Markdown file that starts with a `# ` heading. The lesson view shows headings, paragraphs, bullet
lists, numbered lists, fenced code, `inline code` and **bold**. Nothing else is rendered, and HTML is shown as
text.

Write for someone who has not programmed before:

- One new idea in a step. Name it in bold the first time.
- Show the exact code to type, then say what each part means.
- Say what the learner will see when it works.
- End a lesson with a recap step that lists what was learned.

## Checks

A check looks at evidence and passes or fails. Give every check a `label` that says what it means to the learner:
it is shown in place of the check's own wording.

| Type | Passes when | Fields |
| --- | --- | --- |
| `source` | a project file has (or with `absent`, does not have) some code | `file`, and one of `contains` or `matches` (a regular expression) |
| `compiles` | the project builds | none |
| `console` | the robot program printed some text since the simulation started | `contains` |
| `nt` | a NetworkTables value met a condition at some moment since the robot was enabled | `topic`, `op`, `value`, and optionally `index` for an array and `withinSeconds` |
| `hal` | a simulated device has a value now, or with `sinceEnable` had it at some moment since the robot was enabled | `device`, `id`, `key`, `op`, `value` |
| `junit` | the project's tests pass | `test` to run one test |
| `question` | the learner picks the right choice, shown in the lesson | `question`, `choices`, `answer` (the place of the right choice, from 0), and optionally `why` |
| `answer` | the learner types the right answer in the lesson | `question`, `answer`, and optionally `matches` (a regular expression for every spelling to accept) and `why` |
| `git` | a git command that only reads printed something that matches | `args`, one of `status`, `log --oneline`, `diff`, `branch`, `branch --show-current` and `remote -v` as a list of words, `matches`, and optionally `absent` |

`op` is one of `==`, `!=`, `>`, `>=`, `<`, `<=`.

Prefer a check on what the robot **does** (`hal`, `nt`, `console`) over a check on how the code is **written**
(`source`). There are many right ways to write a line. When a `source` check is needed, use `matches` and allow
any spacing with `\s*`, which is written `\\s*` inside JSON.

Useful values:

- A PWM motor controller on port 0 is `"device": "PWM", "id": "0", "key": "<raw"`. The value is 1500 when stopped,
  above 1500 forward and below it backward: about 2000 is full forward and about 1000 full backward.
- `Telemetry.log("Intake/Running", value)` arrives as the topic `/Telemetry/Intake/Running`.
- AdvantageKit publishes an input under its mechanism's name with the first letter of the field in upper case:
  `leftVolts` of the inputs logged as `Drive` is `/AdvantageKit/Drive/LeftVolts`. An output from
  `Logger.recordOutput("Drive/DistanceMeters", value)` is `/AdvantageKit/RealOutputs/Drive/DistanceMeters`.
- An `nt` check passes when the value met the condition at any moment since the robot was enabled. It cannot tell
  that a motor is stopped at the end, because the motor was also stopped at the start.

To find other device names and keys, start a simulation with the development bridge connected and run
`pnpm dev-bridge call sim.snapshot` (see [docs/operations/dev-bridge.md](../docs/operations/dev-bridge.md)).

## Buttons

`actions` puts buttons under the step text, in the order given.

| Type | Button | What it does |
| --- | --- | --- |
| `open` | Show the file, or Show and the file's name when a step has several | opens `file`, at `line` if given. The first `open` of a step also runs when the step appears |
| `simulate` | Simulate | saves, builds and starts the robot program |
| `enable` | Enable teleop, or Enable autonomous | enables the robot in `mode` (`teleop` or `autonomous`) |
| `keyboard` | Use the keyboard as a gamepad | turns on keyboard driving |
| `insert` | Add the code for me | adds `text` on the line after the first place `after` is found in `file` |
| `add` | Add the file for me | copies `from` (a file under the lesson's `starter/` folder) to `file` in the project, unless the project already has it |

## The solution folder

`solution/` holds each file the lesson's `source` checks name, as it reads when the lesson is finished. The lesson
checker runs every `source` check against it, so a pattern that cannot match the intended code fails in CI. The file
need not be a whole program: the lines the lesson is about are enough.

## The checkpoint folder

The lessons of a track build on one project, so a learner who opens lesson 7 without lessons 1 to 6 has nothing to
work on. The `kitbot-2026` track is an example with many files: each of its checkpoints names the whole project, and the files that are the same in every lesson are stored once in its `shared` folder. A track that builds on another track's project names that track as `"shared"` in its `track.json`, and its lessons can use those files too. A lesson that lists files under `"checkpoint"` in `lesson.json` shows a **Start with this lesson's code**
button on its first step. The button asks first, then replaces those files with the ones in `checkpoint/` and keeps
the learner's own in the project's `lesson-backup` folder.

Unlike a solution, a checkpoint file is a whole file that must build. Its `package` line is swapped for the
project's own. The lesson checker runs the `source` checks of the lesson before against it, so a checkpoint cannot
drift from where that lesson ends. When a lesson changes what its learner ends with, update the checkpoint of the
lesson after it, and of every later lesson that still has that code.

A checkpoint is also the answer to the lesson before it. Once a check has failed, a step shows **Compare with the
finished code**, which opens the learner's file beside the next lesson's checkpoint.

## Before you open a pull request

```sh
pnpm check-lessons
```

It reports any field that is missing or wrong, any step file that is missing, and any `source` check that fails on
the solution. Then walk through the lesson yourself in the IDE, from a new project, as a learner would: the checker
cannot tell whether the text is clear, or whether a `hal` or `nt` check can be passed at all.

A simulated library class may be named differently from what you remember. Lessons target WPILib 2027, where
packages start with `org.wpilib`. Build the lesson's final code in the IDE before writing its text.
