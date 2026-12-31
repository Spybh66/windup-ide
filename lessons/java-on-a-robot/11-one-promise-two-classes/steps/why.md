# Two sensors, one question

A robot program has to run in two places: on the real robot, with real sensors and motors, and in the simulator,
where there are none.

The code that uses a sensor should be the same in both. "How far away is the wall?" does not depend on what kind of
sensor answers.

Java has a tool for exactly this. An **interface** is a list of promises: it names the methods something has, and
says nothing about how they work. Any class may sign up to keep those promises. Code that only relies on the
promises works with every such class.

In this lesson you will write an interface for a distance sensor and give it two classes: the pretend one you have,
and one for a real robot.

This lesson continues from the last one. If you skipped it, select **Start with this lesson's code** first.
