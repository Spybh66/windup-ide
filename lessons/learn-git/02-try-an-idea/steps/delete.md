# Clean up

A branch that is merged has done its job. Delete it:

```sh
git branch -d check-hopper
```

This deletes the name and not the commits. They are part of `main`.

If a branch is not merged, `-d` refuses. That is Git looking after you: those commits are nowhere else.
