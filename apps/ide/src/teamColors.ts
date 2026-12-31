import { registerExtension } from '@codingame/monaco-vscode-api/extensions'
import { ExtensionHostKind } from '@codingame/monaco-vscode-extensions-service-override'

// The team's colors, as the Windup Dashboard has them: gold on black and dark grays
const BLACK = '#000000'
const BACKGROUND = '#121212'
const SURFACE = '#262626'
const RAISED = '#333333'
const BORDER = '#474747'
const TEXT = '#eaeaea'
const MUTED = '#b3b3b3'
const GOLD = '#ffc000'
const GOLD_HOVER = '#d49a00'
const GOLD_SOFT = '#3a2e00'
const HEADING = '#ffd700'

export const TEAM_THEME = 'Windup'

export const TEAM_COLORS: Record<string, string> = {
  focusBorder: GOLD,
  foreground: TEXT,
  descriptionForeground: MUTED,
  'textLink.foreground': GOLD,
  'textLink.activeForeground': HEADING,
  'progressBar.background': GOLD,
  'badge.background': GOLD,
  'badge.foreground': BLACK,

  'button.background': GOLD,
  'button.foreground': BLACK,
  'button.hoverBackground': GOLD_HOVER,
  'button.secondaryBackground': RAISED,
  'button.secondaryForeground': TEXT,
  'checkbox.background': SURFACE,
  'checkbox.border': BORDER,
  'input.background': SURFACE,
  'input.border': BORDER,
  'dropdown.background': SURFACE,
  'dropdown.border': BORDER,
  'inputOption.activeBackground': GOLD_SOFT,
  'inputOption.activeBorder': GOLD,
  'inputOption.activeForeground': TEXT,

  'titleBar.activeBackground': BLACK,
  'titleBar.inactiveBackground': BLACK,
  'titleBar.border': RAISED,
  'activityBar.background': BLACK,
  'activityBar.foreground': GOLD,
  'activityBar.inactiveForeground': MUTED,
  'activityBar.activeBorder': GOLD,
  'activityBar.border': RAISED,
  'modernActivityBarItem.activeForeground': GOLD,
  'activityBarBadge.background': GOLD,
  'activityBarBadge.foreground': BLACK,
  'statusBar.background': BLACK,
  // While another window has the focus
  'statusBar.inactiveBackground': BLACK,
  'statusBar.foreground': TEXT,
  'statusBar.border': RAISED,
  'statusBar.noFolderBackground': BLACK,
  'statusBarItem.remoteBackground': GOLD,
  'statusBarItem.remoteForeground': BLACK,

  'sideBar.background': BACKGROUND,
  'sideBar.border': RAISED,
  'sideBarTitle.foreground': HEADING,
  'sideBarSectionHeader.background': BACKGROUND,
  'sideBarSectionHeader.border': RAISED,
  'panel.background': BACKGROUND,
  'panel.border': RAISED,
  'panelTitle.activeBorder': GOLD,
  'panelTitle.activeForeground': TEXT,
  'list.activeSelectionBackground': GOLD_SOFT,
  'list.activeSelectionForeground': TEXT,
  'list.inactiveSelectionBackground': SURFACE,
  'list.hoverBackground': SURFACE,
  'list.highlightForeground': GOLD,
  'list.focusOutline': GOLD,

  'editorGroupHeader.tabsBackground': BLACK,
  'editorGroupHeader.connectedTabsBackground': BLACK,
  'editorGroupHeader.tabsBorder': RAISED,
  'editorGroup.border': RAISED,
  'tab.activeBackground': BACKGROUND,
  'tab.inactiveBackground': BLACK,
  'tab.activeBorderTop': GOLD,
  'tab.border': RAISED,
  // The gold line above a tab shows only when a person's settings ask for it, not from a theme
  'modernEditorTab.activeForeground': HEADING,
  'editor.background': BACKGROUND,
  'editor.foreground': TEXT,
  'editorCursor.foreground': GOLD,
  'editorLineNumber.activeForeground': GOLD,
  'editor.lineHighlightBackground': '#1c1c1c',
  'editorWidget.background': SURFACE,
  'editorWidget.border': BORDER,
  'editorSuggestWidget.selectedBackground': GOLD_SOFT,
  'terminal.background': BACKGROUND,
  'terminalCursor.foreground': GOLD,

  'quickInput.background': SURFACE,
  'quickInputList.focusBackground': GOLD_SOFT,
  'menu.background': SURFACE,
  'menu.selectionBackground': GOLD_SOFT,
  'menu.selectionForeground': TEXT,
  'notifications.background': SURFACE,
  'notifications.border': BORDER,
  'notificationLink.foreground': GOLD,
  'welcomePage.tileBackground': SURFACE,
  'welcomePage.progress.foreground': GOLD
}

// VS Code's Dark Modern theme, which gives the syntax colors and every color that is not set above
const BASE_THEMES = {
  'dark_modern.json': new URL('@codingame/monaco-vscode-theme-defaults-default-extension/resources/dark_modern.json', import.meta.url),
  'dark_plus.json': new URL('@codingame/monaco-vscode-theme-defaults-default-extension/resources/dark_plus.json', import.meta.url),
  'dark_vs.json': new URL('@codingame/monaco-vscode-theme-defaults-default-extension/resources/dark_vs.json', import.meta.url)
}

/** Adds the team's theme to the themes a person can pick. Call it before the workbench starts, which looks for it. */
export function registerTeamTheme(): void {
  const extension = registerExtension(
    {
      name: 'windup-theme',
      publisher: 'frc-dev-wasm',
      version: '1.0.0',
      engines: { vscode: '*' },
      contributes: { themes: [{ id: TEAM_THEME, label: TEAM_THEME, uiTheme: 'vs-dark', path: './themes/windup.json' }] }
    },
    ExtensionHostKind.LocalProcess,
    { system: true }
  )
  const theme = JSON.stringify({ name: TEAM_THEME, include: './dark_modern.json', colors: TEAM_COLORS })
  extension.registerFileUrl('themes/windup.json', URL.createObjectURL(new Blob([theme], { type: 'application/json' })))
  for (const [file, url] of Object.entries(BASE_THEMES)) extension.registerFileUrl(`themes/${file}`, url.href)
}
