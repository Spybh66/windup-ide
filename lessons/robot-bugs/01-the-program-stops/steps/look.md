# Read the crash

A program that runs into something impossible stops. That is a **crash**. Before it stops, it prints what went
wrong and where. This is the **stack trace**.

Look in the terminal. The first line of the stack trace names the problem: `NullPointerException`. The lines under
it start with `at`. Each is a place in the code, with the newest at the top. Many of them are inside WPILib. Look
for the first one that names your own file, `Robot.java`, and its line number.

Under the stack trace, the IDE says the same in plain words.

`null` means "no object". The program tried to use an object that was never put there.
