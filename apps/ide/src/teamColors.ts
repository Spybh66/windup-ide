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

/**
 * The theme these colors are laid over. They are the default of `workbench.colorCustomizations`, so they lie over any
 * theme a person picks, until that person sets the setting. A default for one theme only is not applied.
 */
export const TEAM_THEME = 'Default Dark Modern'

export const TEAM_BACKGROUND = BACKGROUND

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
  'activityBarBadge.background': GOLD,
  'activityBarBadge.foreground': BLACK,
  'statusBar.background': BLACK,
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
  'editorGroupHeader.tabsBorder': RAISED,
  'editorGroup.border': RAISED,
  'tab.activeBackground': BACKGROUND,
  'tab.inactiveBackground': BLACK,
  'tab.activeBorderTop': GOLD,
  'tab.border': RAISED,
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
