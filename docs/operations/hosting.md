# Hosting

The site and its proxy are two Workers on the team's Cloudflare account, on the free plan. GitHub Actions deploys them
from `master`.

| Worker | Address | Source | Workflow |
| --- | --- | --- | --- |
| `windup-ide` | <https://windup-ide.team3467.workers.dev/> | `hosting/site-worker`, which serves `apps/ide/dist` | `deploy.yml`, on every push |
| `windup-ide-proxy` | <https://windup-ide-proxy.team3467.workers.dev> | `packages/proxy` | `deploy-proxy.yml`, when the proxy changes |

Git, GitHub sign-in and some vendor library downloads go through the proxy, because those servers refuse requests from
a web page.

| Setting | Where | What it does |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | secrets | let both workflows deploy |
| `ALLOWED_ORIGINS` | `packages/proxy/wrangler.jsonc` | the sites the proxy answers. `http://localhost` always works, for development and CI |
| `FRC_PROXY_URL` | repository variable, optional | another proxy address for the site's default and for CI. The workflows have the address above |
| `CI_PROXY_URL` | repository secret, optional | another address for CI alone. It wins over `FRC_PROXY_URL` there |

## Set it up once

You need admin rights on the repository and the two values. The dashboard repository, `WHS-FRC-3467/windup-dashboard`,
has secrets with the same names, but GitHub never shows a secret's value again, so it cannot be copied from there.

1. **Get the values.** The account ID is in the Cloudflare dashboard, on the Workers & Pages page. For the token, use
   the saved copy of the dashboard's token, or create one under My Profile, API Tokens, with the template **Edit
   Cloudflare Workers**, for the team's account. The token must be allowed to edit Workers scripts. The dashboard's
   token deploys a Worker to the same account, so it has that permission unless it was limited to one Worker.

2. **Add the two secrets** on the repository's
   [Actions secrets page](https://github.com/WHS-FRC-3467/windup-ide/settings/secrets/actions), New repository secret.
   Or, as an owner of the organization, make them organization secrets that this repository may read. With the GitHub
   CLI, each command asks for the value, so it does not end up in the shell's history:

   ```sh
   gh secret set CLOUDFLARE_API_TOKEN --repo WHS-FRC-3467/windup-ide
   gh secret set CLOUDFLARE_ACCOUNT_ID --repo WHS-FRC-3467/windup-ide
   ```

   Check: `gh secret list --repo WHS-FRC-3467/windup-ide` lists both. It does not list organization secrets.

3. **Deploy the proxy.** Merging to `master` starts the
   [Deploy proxy workflow](https://github.com/WHS-FRC-3467/windup-ide/actions/workflows/deploy-proxy.yml) when the
   proxy changed. If it failed or did not start, choose Run workflow on `master`.

   Check: this prints status 200 and an XML file. Without the `-H` part the status is 403. In PowerShell write
   `curl.exe`. A new address can take a few minutes to answer.

   ```sh
   curl -i -H "Origin: https://windup-ide.team3467.workers.dev" https://windup-ide-proxy.team3467.workers.dev/maven/maven.revrobotics.com/com/revrobotics/frc/REVLib-java/2026.0.5/REVLib-java-2026.0.5.pom
   ```

4. **Deploy the site.** Merging to `master` starts the
   [Deploy workflow](https://github.com/WHS-FRC-3467/windup-ide/actions/workflows/deploy.yml), and Run workflow does
   too. It stops at once when a secret is missing. The first build has no cache and takes the longest.

   Check: the run is green. Its last step reads a range of a jar from the live site, which this does by hand:

   ```sh
   curl -s -D - -o part.bin -H "Range: bytes=0-99" https://windup-ide.team3467.workers.dev/runtime/2027/frcdevwasm-shim.jar
   curl -sI https://windup-ide.team3467.workers.dev/runtime/2027/frcdevwasm-shim.jar
   ```

   The first prints status 206 and `Content-Range: bytes 0-99/<size>`, and `part.bin` has 100 bytes. The second prints
   a `Content-Length` with the same size. Then create a project on the site, build it and simulate it, add a vendor
   library, and clone a repository with **Git: Clone**.

## Who can publish

Both workflows publish only from `master`. Run workflow on another branch builds the site as a check and stops there.

That guards against a mistake, not against a person: someone who can push a branch can change the workflow in it. To
make `master` the only way to publish, keep the two secrets on the `cloudflare` environment in place of the
repository or the organization, and limit that environment to `master`:

1. On the repository's [Environments page](https://github.com/WHS-FRC-3467/windup-ide/settings/environments), open
   `cloudflare`. Under Deployment branches and tags, choose Selected branches and tags and add `master`.
2. Under Environment secrets, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Take this repository out of the organization secrets of the same names, or delete the repository secrets.

Check: Run workflow on a branch other than `master` ends without a deploy job, and a push to `master` still deploys.

## Deploy by hand

From a computer with Node, in a checkout of `master`. `npx` comes with Node. Sign in once with
`npx wrangler@4 login`, and pick the team's account when a command asks for one.

The proxy, from `packages/proxy`:

```sh
npx wrangler@4 deploy
```

The site needs a finished build in `apps/ide/dist`. A build takes a Linux toolchain ([building](building.md)), so take
the one that CI made: the artifact `site` of the latest Deploy run, which GitHub keeps for one day.

```sh
gh run download <run id> --repo WHS-FRC-3467/windup-ide --name site --dir apps/ide/dist
cd hosting/site-worker
npx wrangler@4 deploy
```

`npx wrangler@4 dev` in the same folder serves that build at `http://localhost:8787` without an account.

## How the site is served

- **Only jars run the Worker.** Cloudflare's static assets [ignore the Range
  header](https://github.com/cloudflare/workers-sdk/issues/8967) and answer HEAD without a size. java-web needs both
  for jars ([runtime](../internals/runtime.md)), so `run_worker_first` in `hosting/site-worker/wrangler.jsonc` sends
  `/runtime/*.jar`, and a settings file the language server reads, to the script. A request for a file that does not exist reaches it too, and gets status 404.
- **Requests are limited per account.** Static files are
  [free and unlimited](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). Requests that
  run a Worker share the free plan's
  [100,000 a day](https://developers.cloudflare.com/workers/platform/limits/) with the proxy and the team's dashboard.
  Measured on a local copy: turning on Java language support takes about 900 requests the first time and about 200 on
  each later page load, because browsers keep the released jars for a day. The whole `test:2027` suite, three projects
  built and simulated without a browser cache, takes about 480.
  At the limit jars get an error until midnight UTC, so projects do not build, and the dashboard stops as well. The
  usage is on the Workers & Pages page of the Cloudflare dashboard.
- **Size.** Workers allow 20,000 files of at most 25 MiB each on the free plan. The build has about 2,500 files and its
  largest is 21 MB, an AdvantageScope field model. The largest jar is 6 MB, which the script holds in memory while it
  cuts a range from it.
- **Headers** are in `apps/ide/public/_headers`. Vite's hashed files are cached for good and every other file is
  revalidated on each use, so a deploy shows up on the next page load. The headers of jars come from the script,
  because `_headers` does not apply to it. The site needs no COOP or COEP: java-web uses no `SharedArrayBuffer`.
  Every page also says that only this site may show it in a frame, that a file is used as the type it is sent as,
  and that other sites learn only the address of the site from a link. A missing file is answered by the script
  with `no-store`, so a browser never keeps the 404 of a hashed name.
- **Wrangler is an exact version** in `deploy.yml` and in the `deploy` script of `packages/proxy/package.json`,
  because those steps hold the account's token. To update, change both to the same version.
- **Its own origin.** Browser storage at this address, with users' projects and a saved GitHub token, is not shared
  with the team's other sites. Projects stay at the address they were made at. Before a move to another address, ask
  people to push or export them.
- **GitHub sign-in** uses upstream's GitHub OAuth App (`CLIENT_ID` in `apps/ide/src/git/auth.ts`), so GitHub shows
  upstream's app name when a user signs in, and sign-in stops if upstream removes the app. It is a device sign-in and
  has no callback address. To use your own, register an OAuth App with device flow enabled and replace the ID.

To change an address, edit the `name` in the Worker's `wrangler.jsonc`, `ALLOWED_ORIGINS`, both workflows and `ci.yml`,
`apps/ide/index.html`, `README.md` and this folder.
