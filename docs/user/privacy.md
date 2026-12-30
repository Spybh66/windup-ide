# Privacy

This page says where your work is kept and what leaves your computer. It describes the software. Whoever runs a
copy of the site can add their own hosting logs, so a site's operator should say so if they do.

## What stays in the browser

- **Your projects.** Files are stored in the browser's private storage for this site. They are not uploaded.
- **Builds and simulation.** Java is compiled and the robot program runs inside the page. Your code is not sent to
  a server to be built or run.
- **Lesson progress.** Which steps are done is kept in this browser. It moves only if you save it to a file
  yourself.
- **Settings and sign-in.** Editor settings, and a GitHub token if you sign in, are kept in this browser.

Browsers keep this storage per address, not per folder. The team's copy is on GitHub Pages at `spybh66.github.io`, so
other sites under that same address could read it.

Clearing the site's data in the browser removes all of this. There is no account and no copy elsewhere, so push
work you care about to a Git host or download the project.

## What leaves the browser

- **Downloading the tools.** The page fetches WPILib, the Java runtime and the editor from the site's own host.
  The team's copy is on GitHub Pages, and GitHub logs visitors' IP addresses for security.
- **Vendor libraries.** Adding a vendor library downloads it through a proxy, because the vendors' servers do not
  let a web page fetch from them directly. The proxy sees which library is asked for, not your code.
- **Git.** Clone, fetch and push go through the same proxy to the Git host you name. A push sends your commits to
  that host, and the proxy passes your sign-in token along with it. The proxy in this repository stores and logs
  nothing. See [the proxy page](proxy.md) to run your own.
- **Extensions.** The Extensions view searches and downloads from the Open VSX gallery.
- **Copilot.** Off until you turn it on. Then what you ask, and the code it reads to answer, go to GitHub under
  your own Copilot plan. See [the Copilot page](copilot.md).

## What is not collected

The software has no analytics and no usage tracking, and VS Code's own telemetry is turned off. Lessons do not
report results to anyone: a mentor sees a student's progress only if the student shows it or shares a progress
file.

## For a team or a class

Students do not need an account to use the site or the lessons. A GitHub account is needed only to push code or to
use Copilot, and each of those is the student's own choice.
