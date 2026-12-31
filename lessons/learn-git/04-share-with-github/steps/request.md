# Ask for a review

On a team, you do not push to `main`. You push a branch and ask for it to be merged. This is a **pull request**. Someone
else reads your change first, and two people find more mistakes than one.

```sh
git switch -c check-the-bolts
```

Change something, and commit it. Then:

```sh
git push -u origin check-the-bolts
```

On the repository's page, GitHub offers **Compare & pull request**. Select it. Write what you changed, why, and how you
tested it. "Shot 10 pieces from 3 meters in the simulator, all scored" helps a reviewer more than "it works".

When someone asks for a change, commit and push to the same branch. The pull request updates by itself. After it is
merged, get the new `main`:

```sh
git switch main
git pull
```
