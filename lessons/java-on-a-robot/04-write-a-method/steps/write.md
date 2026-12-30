# Write a method

Find the `}` that ends the `public Robot()` block. Start a new line after it and add:

```java
public void sayReady() {
  System.out.println("Robot ready");
}
```

Read the first line one word at a time:

- `public` means code in other files may use this method. A later lesson comes back to it.
- `void` means the method gives nothing back when it is done. It does its work and that is all.
- `sayReady` is the name. You choose it. A good name says what the method does.
- `()` is where a method's inputs are listed. This one has none.

The block after it is the method's **body**: the code that runs when the method is used.

A method goes inside the class, and outside every other method. That is why it starts after the `}` of `public
Robot()`, not before it.

Select **Check**. It builds the project. A simulation would print nothing new yet, because writing a method only
describes the work. Nothing has asked for the work to be done.
