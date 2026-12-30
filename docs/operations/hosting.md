# Hosting

The site is served by GitHub Pages at <https://spybh66.github.io/windup-ide/>. `.github/workflows/deploy.yml` builds
and publishes it on every push to `master`. Git, GitHub sign-in and some vendor library downloads go through a small
Cloudflare Worker, the proxy in `packages/proxy`, because those servers refuse requests from a web page.

| Setting | Where | What it does |
| --- | --- | --- |
| `FRC_PROXY_URL` | repository variable | the proxy's address: the site's default for `wpilib.vendorProxy`, and what CI uses |
| `CI_PROXY_URL` | repository secret, optional | another address for CI alone. It wins over `FRC_PROXY_URL` there |
| `ALLOWED_ORIGINS` | `packages/proxy/wrangler.jsonc` | the sites the proxy answers. `http://localhost` always works, for development and CI |

## Set it up once

You need a Cloudflare account (the free plan is enough), Node, and admin rights on the repository. Run the
commands in a checkout that has this file, from its `packages/proxy` folder. They use `npx`, which comes with Node. The `gh` commands do the same as the settings page named beside them.

1. **Sign in to Cloudflare.** A browser window opens and asks you to allow Wrangler.

   ```sh
   cd packages/proxy
   npx wrangler@4 login
   ```

   Check: `npx wrangler@4 whoami` shows your account.

2. **Deploy the Worker**, from the same folder. A new account is asked to choose a workers.dev subdomain first.

   ```sh
   npx wrangler@4 deploy
   ```

   Check: it ends with an address like `https://frc-dev-wasm-proxy.<your subdomain>.workers.dev`. Copy it.

3. **Check the Worker.** In PowerShell write `curl.exe`. A new subdomain can take a few minutes to answer.

   ```sh
   curl -i -H "Origin: https://spybh66.github.io" https://<your proxy>/maven/maven.revrobotics.com/com/revrobotics/frc/REVLib-java/2026.0.5/REVLib-java-2026.0.5.pom
   ```

   Check: status 200 and an XML file. Without the `-H` part the status is 403.

4. **Give the repository the address**, with `https://` and no path. In the settings this is
   [Secrets and variables, Actions, Variables](https://github.com/Spybh66/windup-ide/settings/variables/actions),
   New repository variable.

   ```sh
   gh variable set FRC_PROXY_URL --repo Spybh66/windup-ide --body "https://<your proxy>"
   ```

   Check: `gh variable list --repo Spybh66/windup-ide` lists it. After the next CI run, the `java` and `java-browser`
   suites can download vendor libraries. They need no secret unless CI should use another address: then add
   `CI_PROXY_URL` on the [Secrets tab](https://github.com/Spybh66/windup-ide/settings/secrets/actions).

5. **Turn on GitHub Pages.** On the [Pages settings page](https://github.com/Spybh66/windup-ide/settings/pages), under
   Build and deployment, set Source to **GitHub Actions**.

   Check: `gh api repos/Spybh66/windup-ide/pages --jq .build_type` prints `workflow`.

6. **Publish.** Push to `master`, or open the [Deploy workflow](https://github.com/Spybh66/windup-ide/actions/workflows/deploy.yml)
   and choose Run workflow on `master`. The first build has no cache and takes the longest.

   Check: the run is green and has no warning about `FRC_PROXY_URL`. Then, on the site, create a project, build it and
   simulate it. Open Settings and search for `vendorProxy`: the default is your address. Clone a repository with
   **Git: Clone**, which uses the proxy.

## Keeping it up

- The Worker does not follow the repository. Run step 2 again after a change to `packages/proxy`, also one that comes
  with an upstream merge, such as a new vendor host. To let GitHub do it, add the secrets `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` to an environment named `cloudflare`, and start the Deploy proxy workflow by hand.
- A new proxy address needs step 4 and a new deploy, because it is written into the build.
- To move the site to another address, change `ALLOWED_ORIGINS` and deploy the Worker, then change the address in
  `apps/ide/index.html`, `README.md` and this folder. The workflow takes the base path from the Pages settings.
  Projects stay in browser storage at the old address, so ask people to push or export them first.

## What GitHub Pages means for the site

- **All Pages sites of one account share one browser origin.** `https://spybh66.github.io/windup-ide/` and every
  other `https://spybh66.github.io/...` site can read each other's browser storage. That holds the users' projects and
  a saved GitHub token. Publish only pages you trust on that account, or give this site an origin of its own: a custom
  domain, or an organization that has no other Pages site.
- **Headers.** Pages cannot set COOP or COEP. The site does not need them: java-web uses no `SharedArrayBuffer`.
- **Range requests.** java-web reads jars with HTTP Range. Pages answers them for `.jar` files, which it does not
  compress. See [runtime](../internals/runtime.md).
- **Size.** Pages allows 1 GB for a site and 100 MB for a file in the repository. The build is about 440 MB, and its
  largest file is 21 MB. Pages also has a soft limit of 100 GB of traffic a month.
- **GitHub sign-in** uses upstream's GitHub OAuth App (`CLIENT_ID` in `apps/ide/src/git/auth.ts`), so GitHub shows
  upstream's app name when a user signs in, and sign-in stops if upstream removes the app. It is a device sign-in and
  has no callback address. To use your own, register an OAuth App with device flow enabled and replace the ID.
