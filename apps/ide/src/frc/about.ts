import type * as vscode from 'vscode'

// This site is free software under the AGPL, which asks that everyone who uses it over a network can get the source
// of the version they are using. The About command and its status bar item are that offer.

export const ABOUT_COMMANDS = [{ command: 'wpilib.about', title: 'About This Site and Its Source Code', category: 'WPILib' }]

const UPSTREAM = 'https://github.com/Project516/frc-dev-wasm'

/**
 * The address of a repository's web page, from what `git remote get-url` or a CI variable gives:
 * `https://github.com/owner/repo.git`, `git@github.com:owner/repo.git` or `owner/repo`. Undefined when it is none of these.
 */
export function repositoryPage(remote: string | undefined): string | undefined {
  const value = remote?.trim() ?? ''
  const ssh = /^git@([\w.-]+):([\w.-]+\/[\w.-]+?)(\.git)?$/.exec(value)
  if (ssh) return `https://${ssh[1]}/${ssh[2]}`
  const web = /^https:\/\/(?:[^@/]+@)?([\w.-]+\/[\w.-]+\/[\w.-]+?)(\.git)?\/?$/.exec(value)
  if (web) return `https://${web[1]}`
  if (/^[\w.-]+\/[\w.-]+$/.test(value)) return `https://github.com/${value}`
  return undefined
}

/** The pages the About dialog links to. `version` ends in the commit, as in `0.9.0 (abc1234)`. */
export function aboutLinks(source: string | undefined, version: string): { source: string; exact?: string; license: string; privacy: string; fork: boolean } {
  const page = repositoryPage(source) ?? UPSTREAM
  const commit = /\(([0-9a-f]{7,40})\)\s*$/.exec(version)?.[1]
  return {
    privacy: `${page}/blob/${commit ?? 'HEAD'}/docs/user/privacy.md`,
    source: page,
    exact: commit ? `${page}/tree/${commit}` : undefined,
    license: `${page}/blob/${commit ?? 'HEAD'}/LICENSE`,
    fork: page.toLowerCase() !== UPSTREAM.toLowerCase()
  }
}

export function registerAbout(api: typeof vscode): void {
  const links = aboutLinks(__APP_SOURCE__, __APP_VERSION__)
  api.commands.registerCommand('wpilib.about', async () => {
    const detail = [
      `Version ${__APP_VERSION__}, built ${__APP_DATE__.slice(0, 10)}.`,
      'Your projects are stored in this browser. The site does not upload them. They leave it only when you push to a Git host or use a feature that sends code, such as Copilot.',
      'This site is free software under the GNU Affero General Public License, version 3. You may get its source code, change it and run your own copy.',
      links.fork ? `It is built from ${links.source}, which is based on FRC Dev WASM by Project516 (${UPSTREAM}).` : `It is built from ${links.source}.`,
      'WPILib, AdvantageScope, VS Code and the other projects it builds on keep their own licenses.'
    ].join('\n\n')
    const choice = await api.window.showInformationMessage('About Windup IDE', { modal: true, detail }, 'Source Code', 'License', 'Privacy')
    if (choice === 'Source Code') await api.env.openExternal(api.Uri.parse(links.exact ?? links.source))
    if (choice === 'Privacy') await api.env.openExternal(api.Uri.parse(links.privacy))
    if (choice === 'License') await api.env.openExternal(api.Uri.parse(links.license))
  })
  const item = api.window.createStatusBarItem(api.StatusBarAlignment.Right, -100)
  item.text = '$(law) Source'
  item.tooltip = 'About this site, its license and its source code'
  item.command = 'wpilib.about'
  item.show()
}
