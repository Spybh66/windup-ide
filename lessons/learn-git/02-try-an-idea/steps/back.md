# Go back to the code that works

Keep `checklist.txt` open where you can see it, and type:

```sh
git switch main
```

The fifth line is gone from the file. Git changed your files to what they are on `main`. The line is not lost. It is on
the other branch. Go there and back again to see it:

```sh
git switch check-hopper
git switch main
```

Commit before you switch. If you have changes that are not committed, Git takes them along, or refuses to switch when they
would be overwritten.
