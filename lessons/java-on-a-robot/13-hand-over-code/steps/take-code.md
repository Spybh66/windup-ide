# A method that takes code

A parameter needs a type. The type for "a piece of code that takes nothing and gives nothing back" is `Runnable`.
It is an interface that comes with Java, and it promises one method: `run()`.

Open `Robot.java`. Add this method after the `}` that ends `toSeconds`:

```java
public void runTwice(Runnable job) {
  job.run();
  job.run();
}
```

`job` is the code that was handed in. `job.run()` runs it. This method runs it two times.

`runTwice` has no idea what the job is. It only knows the promise: a `Runnable` can be run.

Select **Check**.
