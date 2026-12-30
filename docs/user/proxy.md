# Self-hosting the proxy

A Cloudflare Worker for the requests a browser page cannot make on its own,
because the server sends no CORS headers:

- `/maven/<repository>/<artifact>`: downloads from the vendor library
  repositories in the WPILib marketplace (CTRE, REV, AdvantageKit, DogLog and
  others). Only GET and HEAD of artifact files (`.jar`, `.pom`, `.json`,
  checksums, `maven-metadata.xml`) under the repositories listed in
  `packages/proxy/src/index.js` are allowed, plus the vendordep files the WPILib extension
  reads to check for library updates. Released files are cached at the edge for a week,
  and JSON files and version lists for an hour. Maven Central blocks Cloudflare's
  addresses, so its files come from Google's mirror of it. Run
  `node packages/proxy/update-allowlist.mjs` to add hosts the marketplace has gained since
  your copy.
- `/git/<host>/<repository>/<git endpoint>`: git clone, fetch and push, GitHub
  included. Only git's three smart HTTP endpoints on a public host name (no
  address, port or user name) are allowed, redirects are followed only to the
  same host, and only the headers git needs (including `authorization`) are
  forwarded, so the Worker sees the tokens of the users who push through it.
- `/github/login/device/code` and `/github/login/oauth/access_token`: the two
  POST requests of GitHub's device sign-in.

Requests must come from an address in `ALLOWED_ORIGINS` or from
`http://localhost`. The Worker stores and logs nothing.

A build of the site has a default proxy, the address in `FRC_PROXY_URL` when it was built. Without that variable it is
upstream's instance, `https://frc-proxy.project516.dev`, which answers only upstream's own sites. The setup of this
fork's site and proxy is in [hosting](../operations/hosting.md).

## Deploy your own

You need a Cloudflare account. The free Workers plan (100,000 requests a day)
is enough for a team.

1. In `packages/proxy/wrangler.jsonc`, set `ALLOWED_ORIGINS` to the address your IDE is served
   from, for example `https://example.github.io`. Separate several with commas.
2. The Worker is served at `https://frc-dev-wasm-proxy.<your subdomain>.workers.dev`. To use a hostname in a zone
   on your account instead, add
   `"routes": [{ "pattern": "proxy.example.com", "custom_domain": true }]` and set `"workers_dev": false`.
3. From `packages/proxy`, run `pnpm dlx wrangler@4 login`, then
   `pnpm run deploy`.
4. Check it:
   `curl -H 'Origin: <your IDE address>' https://<your proxy>/maven/maven.revrobotics.com/com/revrobotics/frc/REVLib-java/2026.0.5/REVLib-java-2026.0.5.pom`
   prints a pom file. Without the `Origin` header it answers 403.
5. In the IDE, set `wpilib.vendorProxy` to `https://<your proxy>`, or build the site with
   `FRC_PROXY_URL=https://<your proxy>` to make it the default for everyone. Vendor libraries, the
   vendor library list, git (its `/git` route) and GitHub sign-in then all go through it.
6. The `Origin` check keeps other websites out, not scripts. If the proxy has a
   hostname in your own zone, add a rate limiting rule for it in the Cloudflare dashboard
   (Security, WAF, Rate limiting rules), so a script cannot use up the daily
   requests.

Without wrangler: create a Worker in the Cloudflare dashboard, paste
`packages/proxy/src/index.js` as its code, add a plain text variable `ALLOWED_ORIGINS`, and
add a custom domain or enable its workers.dev route.
