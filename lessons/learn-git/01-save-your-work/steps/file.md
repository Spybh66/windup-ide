# Choose, then save

Make something new to keep. In the file list on the left, right-click an empty place, select **New File** and name it
`checklist.txt`. Put this in it:

```text
# Match checklist

1. Battery charged
2. Bumpers on
```

Type `git status`. The file is under `Untracked files`: Git sees it and does not keep it yet. Choose it and look again:

```sh
git add checklist.txt
git status
```

It has moved to `Changes to be committed`. That place is called the **staging area**. It is like a box you pack before
you close it. If you changed five files and only two belong together, you add those two.

Close the box:

```sh
git commit -m "Add a match checklist"
```
