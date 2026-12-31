# Call your method

To run a method, write its name with round brackets after it. That is a **call**.

In the `public Robot()` block, add this line under the one that prints `Hello, robot`:

```java
sayReady();
```

When Java reaches the call, it jumps into the body of `sayReady`, runs it to the end, and comes back to the line
after the call.

`System.out.println("Hello, robot")` is a call as well. It runs a method named `println` that someone else wrote.

Select **Simulate**. The terminal shows `Robot ready` right after `Hello, robot`. Select **Check**.
