# Bring the idea over

The idea is good, so `main` should have it. To **merge** is to bring the commits of another branch into the one you are
on. You are on `main`, so type:

```sh
git merge check-hopper
```

Git says `Fast-forward`. `main` had no commits of its own in the meantime, so it only had to move ahead.

The direction matters: go to the branch that should get the work, and name the branch that has it.

Look at the file, and at `git log --oneline`. The line and the commit are both on `main`.
