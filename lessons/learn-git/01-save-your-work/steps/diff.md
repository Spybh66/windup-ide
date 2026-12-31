# See what you changed

Add a third line to `checklist.txt`:

```text
3. Radio light on
```

Before you commit, look at what you are about to save:

```sh
git diff
```

`diff` is short for difference. A line that starts with `+` was added. A line that starts with `-` was taken away. A
changed line shows up as both: the old one with `-` and the new one with `+`.

Do this before every commit. It is how you find the test number you forgot to change back.

Do not commit yet. Answer the question and select **Check**.
