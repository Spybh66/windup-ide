# The first person

You play both people. The first one thinks "charged" is not exact enough. Make a branch:

```sh
git switch -c battery-volts
```

In `checklist.txt`, change the first line to:

```text
1. Battery above 12.5 volts
```

Commit it:

```sh
git commit -am "Say how full the battery is"
```
