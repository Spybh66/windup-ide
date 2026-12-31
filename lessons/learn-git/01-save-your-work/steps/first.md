# The first commit

A commit takes two commands. The first chooses what goes in, and the second saves it:

```sh
git add .
git commit -m "Save the robot program"
```

- `git add .` chooses every changed file. The dot means "this folder and all in it".
- `-m` is for **message**, the sentence that says what you did.

See the history:

```sh
git log --oneline
```

There is one line. The letters and numbers at the start are the commit's own name, and your message follows.

Some files are left out on purpose. The file `.gitignore` lists them: things the computer makes again by itself, such as
the `build` folder.
