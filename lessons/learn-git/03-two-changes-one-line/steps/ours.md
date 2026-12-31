# The second person

The second person starts from `main`, which does not have that change:

```sh
git switch main
```

The first line says `1. Battery charged` again. Last week a battery fell out, so this person writes:

```text
1. Battery strapped down
```

Commit it on `main`:

```sh
git commit -am "Strap the battery down"
```

Now the two branches disagree about one line.
