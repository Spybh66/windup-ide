# Undo a mistake

Now break something. Open `checklist.txt`, select everything in it and delete it. Wait a second, so it is saved. The file
is empty.

Bring it back:

```sh
git restore checklist.txt
```

Look at the file. `restore` puts back the file as it was in the last commit.

Be careful with it. Whatever you changed since that commit is gone, and Git cannot bring it back, because you never
gave it to Git. Look at `git diff` first.
