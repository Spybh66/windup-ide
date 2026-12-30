# Run the scheduler every loop

A class holds variables, and it holds **methods**. A method is a named block of code. `robotPeriodic` is a method:
the robot runs it 50 times each second.

Writing a method's name with round brackets after it runs the method. That is a **call**.
`System.out.println("Hello")` is a call you have already written.

Go back to `Robot.java`. Its `robotPeriodic` method has a comment in it and no code. Add this line under the
comment:

```java
Scheduler.getDefault().run();
```

Read it from left to right. It is two calls in a row:

- `Scheduler.getDefault()` asks for the robot's **scheduler** object.
- `.run()` calls the `run` method of that object.

The scheduler is the part of the library that runs the robot's work. Each piece of work is called a **command**.
Every loop, `run()` lets every running command take its next step. Without this line, no command would ever run.

Select **Check**. The first build of this project takes longer than usual, because it downloads the logging
library.
