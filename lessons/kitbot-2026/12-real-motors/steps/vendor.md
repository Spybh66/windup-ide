# A library from the motor's maker

The robot library does not know how to talk to a TalonFX. The company that makes the motor publishes its own
library for that, named **Phoenix 6**. A library from a parts maker is called a **vendor library**.

A project lists its vendor libraries as files in its `vendordeps` folder. Each file says where to download one
library from. `AdvantageKit.json` is already there: the logging library is a vendor library too.

Select **Add the file for me**. `Phoenix6.json` is added to `vendordeps` and opens. You do not need to read it.

Then select **Check**. The first build after adding the file downloads Phoenix 6, so it takes longer and needs a
network connection.
