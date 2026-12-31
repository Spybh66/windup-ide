# Finish the merge

`git add` tells Git that a file is settled. Then commit:

```sh
git add checklist.txt
git commit -m "Merge battery-volts"
```

See what happened:

```sh
git log --oneline --graph
```

The line splits in two and comes back together. The last commit has both parents.

Delete the branch, since its work is done:

```sh
git branch -d battery-volts
```
