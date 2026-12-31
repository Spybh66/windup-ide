# Take back a commit

A mentor tells you that the robot starts the match with an empty hopper this year. The commit was a mistake, and it is on
`main` already.

```sh
git revert --no-edit HEAD
```

`HEAD` is the commit you are on. To **revert** a commit is to make a new one that does the opposite. `--no-edit` lets Git
write the message.

Look at `git log --oneline`. Both are there: the mistake, and the commit that undoes it. The history stays honest, and
nobody who already has the first commit gets confused.

To undo an older one, use the letters and numbers from the log in place of `HEAD`.
