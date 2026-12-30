import type * as vscode from 'vscode'
import { parseGitHubRepo } from '../git/objects'
import { plainText } from '../plainText'
import { workspaceFolder } from '../workspace'
import type { FrcHost } from './services'
import { openFolder } from './projects'
import { isShared, packProject, unpackProject } from './projectLink'

// Links that open a project: one that names its GitHub repository, or one that holds the code itself.

// Longer than this, chat apps start to cut a message
const LONG_LINK = 2000

const exists = (api: typeof vscode, uri: vscode.Uri) => api.workspace.fs.stat(uri).then(() => true, () => false)

// The page's address with nothing of this visit in it, such as a lesson
const pageAddress = () => `${window.location.origin}${window.location.pathname}`

async function sharedFiles(api: typeof vscode, root: vscode.Uri): Promise<{ files: Record<string, string>; left: string[] }> {
  const files: Record<string, string> = {}
  const left: string[] = []
  const read = async (dir: vscode.Uri, prefix: string): Promise<void> => {
    for (const [name, type] of await api.workspace.fs.readDirectory(dir)) {
      const path = `${prefix}${name}`
      const uri = api.Uri.joinPath(dir, name)
      if (type & api.FileType.Directory) {
        if (prefix !== '' || ['src', 'vendordeps', '.wpilib'].includes(name)) await read(uri, `${path}/`)
      } else if (isShared(path)) {
        try {
          files[path] = new TextDecoder('utf-8', { fatal: true }).decode(await api.workspace.fs.readFile(uri))
        } catch {
          // A picture or another binary file
          left.push(path)
        }
      }
    }
  }
  await read(root, '')
  return { files, left }
}

/** Copies a link to the open project. */
export async function copyProjectLink(api: typeof vscode, host: FrcHost): Promise<void> {
  const root = api.workspace.workspaceFolders?.[0]?.uri
  if (!root) throw new Error('Open a robot project first')
  await api.workspace.saveAll(false)
  const remotes = await host.git(['remote', '-v'], root.path)
  const url = remotes?.code === 0 ? /^origin\t(\S+)/m.exec(remotes.out)?.[1] : undefined
  const repo = url ? parseGitHubRepo(url) : undefined

  const toRepo = { label: 'Link to the GitHub repository', detail: repo && `Opens ${repo.owner}/${repo.repo} as it was last pushed. The reader needs access to it.` }
  const toCode = { label: 'Link that holds the code', detail: 'Opens a copy of the code as it is now. Anyone with the link can read it. Git history stays behind.' }
  const choice = repo ? await api.window.showQuickPick([toRepo, toCode], { title: 'Copy Link to This Project' }) : toCode
  if (!choice) return
  if (choice === toRepo) {
    await api.env.clipboard.writeText(`${pageAddress()}?github=${repo!.owner}/${repo!.repo}`)
    void api.window.showInformationMessage('Link copied. It opens the repository as it was last pushed.')
    return
  }

  const { files, left } = await sharedFiles(api, root)
  if (!files['build.gradle']) throw new Error('The open folder is not a robot project')
  const name = root.path.split('/').filter(Boolean).pop() ?? 'project'
  let fragment: string
  try {
    fragment = await packProject({ name, files })
  } catch (error) {
    throw new Error(`${error instanceof Error ? error.message : String(error)} Push it to GitHub and share that link, or use Export Project as Zip.`)
  }
  const link = `${pageAddress()}#${fragment}`
  await api.env.clipboard.writeText(link)
  const length = link.length.toLocaleString('en-US')
  const long = link.length > LONG_LINK ? ` It is ${length} characters long, which some chat apps cut off. Email or a shared document keeps it whole.` : ''
  const skipped = left.length ? ` ${left.length} binary file${left.length === 1 ? ' was' : 's were'} left out.` : ''
  void api.window.showInformationMessage(plainText(`Link copied. Anyone who has it can read the code.${long}${skipped}`))
}

async function openProjectLink(api: typeof vscode, fragment: string): Promise<void> {
  const project = await unpackProject(fragment)
  if (!project) return
  const count = Object.keys(project.files).length
  const choice = await api.window.showInformationMessage(
    `Open the project ${project.name} from this link?`,
    { modal: true, detail: `The link holds ${count} file${count === 1 ? '' : 's'}, which are copied into a new project in this browser. Building or simulating a project runs its code, so open it only when you know who sent it.` },
    'Open'
  )
  if (!choice) return
  let folder = api.Uri.joinPath(workspaceFolder, project.name)
  for (let n = 2; await exists(api, folder); n++) folder = api.Uri.joinPath(workspaceFolder, `${project.name}-${n}`)
  for (const [path, text] of Object.entries(project.files)) await api.workspace.fs.writeFile(api.Uri.joinPath(folder, ...path.split('/')), new TextEncoder().encode(text))
  await openFolder(api, folder.path)
}

/** Opens the project a link holds, when the page starts and when a link is pasted into an open page. */
export function watchProjectLinks(api: typeof vscode): boolean {
  const take = () => {
    const fragment = window.location.hash
    if (!fragment.startsWith('#project=')) return false
    // It leaves the address, so a reload does not ask again
    history.replaceState(history.state, '', window.location.pathname + window.location.search)
    void openProjectLink(api, fragment).catch((error: unknown) => api.window.showErrorMessage(plainText(error instanceof Error ? error.message : String(error))))
    return true
  }
  window.addEventListener('hashchange', take)
  return take()
}
