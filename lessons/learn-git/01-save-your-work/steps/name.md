# Tell Git who you are

Every commit has the name and email address of the person who made it. Type these two lines, with your own between the
quotes:

```sh
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

Nothing is printed when it works.

**Think before you choose.** Everyone who can see the repository can see both. Many teams' repositories are open to the
whole world. A first name is enough. GitHub can give you an address that hides your real one. Ask a mentor what your team
does.

This browser remembers them, so you do this once on each computer. On a shared computer, check who it thinks you are:

```sh
git config user.name
```
