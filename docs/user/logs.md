# Logs

A robot program that writes a log leaves it in the project's `logs` folder when the simulation stops. The
terminal prints `Saved logs/` and the name of the file. This covers WPILib's own data log (`.wpilog`) and the
packed log AdvantageKit writes (`.wpilogxz`).

The project is stored by the browser, so the logs are there the next time the project is opened.

## Looking at a log

Right click a log in the file tree and select **Open in AdvantageScope**. AdvantageScope opens in a tab with
the file loaded. Nothing is downloaded and nothing leaves the browser.

A log from a real robot opens the same way once it is in the project's `logs` folder.

## Keeping a log

Right click a log and select **Download** for a copy on the computer. Clearing the site's data removes the
project and its logs.
