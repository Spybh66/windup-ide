# Give the project a history

You talk to Git in the **terminal**, the place for typing commands. To open it, hold **Ctrl** and press the key
above **Tab**. A panel opens at the bottom of the window. If it has no line that ends with `$`, select the **+** at the
top right of the panel. Then type this and press **Enter**:

```sh
git init -b main
```

`init` starts a history for this folder. The whole project with its history is called a **repository**, or repo.
`-b main` names its first line of history `main`, the name most teams use.

Now ask Git what it sees:

```sh
git status
```

It says `On branch main`, then `No commits yet`, and then a list of files it is not keeping yet. Nothing is saved. You
can run `git status` as often as you like, because it only looks.
