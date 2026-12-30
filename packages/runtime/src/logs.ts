// A robot program picks the paths of its DataLogs, so only a file under the project's logs folder is copied out.
export const isLogFile = (path: string): boolean => path.startsWith('logs/') && !path.split('/').includes('..');

// AdvantageKit writes its log itself and names the file in the program's output, first when it opens the file and
// again when it renames it. The log is found from those lines, as nothing else reports it.
const NAMED_LOG = /"(logs\/[^"\r\n]+\.wpilog(?:xz)?)"/g;
export const logPathsNamedIn = (output: string): string[] => [...output.matchAll(NAMED_LOG)].map((match) => match[1]).filter(isLogFile);
