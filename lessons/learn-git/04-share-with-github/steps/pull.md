# Get what others did

Your teammates push too. To **pull** is to get their commits and merge them into your branch:

```sh
git pull
```

Do it when you start working, before you change anything. Then you build on what the team has and not on last week's code.

If GitHub has commits you do not have, it refuses your push. That is not an error to fight. Pull, settle a conflict if
there is one, and push again.

Never use `git push --force` on a branch you share. It makes GitHub's history look like yours and drops the commits of
others.
