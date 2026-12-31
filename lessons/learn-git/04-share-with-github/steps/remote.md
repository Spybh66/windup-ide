# Connect to GitHub

On `github.com`, select **New repository**. Give it a name such as `robot-practice`, make it private, and leave every box
for extra files empty. Your repository has files already.

GitHub shows an address. Give it to Git, with your own names in place of `your-name` and `robot-practice`:

```sh
git remote add origin https://github.com/your-name/robot-practice.git
git remote -v
```

A **remote** is a copy of the repository somewhere else. `origin` is what everyone calls the main one. `-v` shows the
address.

This only writes down the address. Nothing has been sent.
