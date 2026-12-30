# What you learned

The program read the stick once and used that number for the rest of the match.

You can use:

- **Cut the search in half**: check a value in the middle. If it is wrong there, the bug is before it.
- **Ask when a line runs**: once at the start, or in every loop.
- **A variable holds a number, not a connection.** `forward` does not follow the stick by itself.

Commands have this one too. `drive(driver.getLeftY())` hands over one number, read when the robot turns on.
`drive(() -> driver.getLeftY())` hands over a way to read it again. That is why the drive commands take a lambda.
