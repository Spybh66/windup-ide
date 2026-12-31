# The conflict

Merge the first person's work:

```sh
git merge battery-volts
```

Git says:

```text
CONFLICT (content): Merge conflict in checklist.txt
Automatic merge failed; fix conflicts and then commit the result.
```

It tells you which file and what to do. The merge is not broken, only half done. `git status` says the same and names each
file that needs you, as `both modified`.

If you ever want out, `git merge --abort` puts everything back as it was before. Do not do it here.
