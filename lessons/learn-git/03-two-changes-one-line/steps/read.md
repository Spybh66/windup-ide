# Read the marks

Open `checklist.txt`. Git wrote both versions into it:

```text
<<<<<<< HEAD
1. Battery strapped down
=======
1. Battery above 12.5 volts
>>>>>>> battery-volts
```

- From `<<<<<<<` to `=======` is the line on the branch you are on. `HEAD` means "where you are".
- From `=======` to `>>>>>>>` is the line on the branch you are merging.

Everything outside the marks is already merged.

In Java it looks the same, and the project does not build until the marks are gone.
