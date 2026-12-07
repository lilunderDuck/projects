import { formatPath, ShellExec } from "../common"
import { LOGGER } from "./discovery"

const enum GitDateFormat {
  ISO_8601_ALIKE = "--format=%ci",
  SHORT = "--format=%cd --date=short",
  RELATIVE_TIME = "--format=%cr",
}

export async function getRepoStats(projectFolderPath: string) {
  const BASE_COMMAND_ARGS = ["cd", projectFolderPath, "&&", "git"]

  const [
    totalCommits,
    createdDate,
    lastUpdatedDate
  ] = await Promise.all([
    new ShellExec<number>([...BASE_COMMAND_ARGS, "rev-list", "--count", "HEAD"])
      .getAsInt()
      .orElseDefault(0)
      .executeDangerously(),
    new ShellExec<string>([...BASE_COMMAND_ARGS, "log", "--max-parents=0", GitDateFormat.SHORT])
      .orElseDefault('')
      .executeDangerously(),
    new ShellExec<string>([...BASE_COMMAND_ARGS, "log", "-1", GitDateFormat.RELATIVE_TIME])
      .orElseDefault('')
      .executeDangerously()
  ])

  return {
    totalCommits,
    createdDate,
    lastUpdatedDate
  }
}

export async function getTotalCommits(projectFolderPath: string) {
  LOGGER.info("|  Getting total commits from", formatPath(projectFolderPath))
  return new ShellExec<number>(["cd", projectFolderPath, "&&", "git", "rev-list", "--count", "HEAD"])
    .getAsInt()
    .orElseDefault(0)
    .executeDangerously()
  // ...
}

export async function getProjectDates(projectFolderPath: string) {
  const [firstCommitDate, recentCommitDate] = await Promise.all([
    new ShellExec<string>(["cd", projectFolderPath, "&&", "git", "log", "--max-parents=0", GitDateFormat.SHORT])
      .orElseDefault('')
      .executeDangerously(),
    new ShellExec<string>(["cd", projectFolderPath, "&&", "git", "log", "-1", GitDateFormat.RELATIVE_TIME])
      .orElseDefault('')
      .executeDangerously()
  ])

  return [firstCommitDate, recentCommitDate] as const
}

// TODO:
export async function getLastCommitMessages(projectFolderPath: string, amount: number) {
  const output = await new ShellExec<string>(["cd", projectFolderPath, "&&", "git", "log", "--oneline", "-n", amount])
    .orElseDefault('')
    .executeDangerously()
  // ...

  // console.log(output)
}