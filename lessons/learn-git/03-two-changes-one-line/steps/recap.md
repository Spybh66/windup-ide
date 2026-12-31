# What you learned

You settled a conflict. You used:

- **Merge conflict**: two branches changed the same line, and Git asks you.
- The marks: yours is between `<<<<<<<` and `=======`, and theirs is between `=======` and `>>>>>>>`.
- `git add` for "this file is settled", then `git commit`.
- `git merge --abort`: go back to before the merge.
- `git log --oneline --graph`: the history as a drawing.

How to have fewer of them:

- Keep branches small, and merge them after days and not weeks.
- Bring the newest `main` into your branch often.
- Say who works on which file. One person for each mechanism works well.

Next, you put the project where your whole team can reach it.
