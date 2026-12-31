# Get the team's code

Your team has a repository already. To **clone** is to copy a repository with its whole history to your computer.

In this IDE, press **F1** and choose **Git: Clone**. Paste the address of the repository. The IDE copies it and opens it as
your project. A copy made this way has its `origin` set, so you do not need `git init` or `git remote add`.

From there, a day of work looks like this:

1. `git switch main` and `git pull`: start from what the team has.
2. `git switch -c what-i-do`: a branch for one idea.
3. Change, build, simulate. `git diff`, then `git commit -am "..."`. Repeat.
4. `git push -u origin what-i-do`, and open a pull request.
