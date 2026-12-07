import { formatPath, LICENSE_REGISTRY, NotLog4j, ProjectType, type IProjectStat, type MarkdownPage, type ProjectGroupMetadataSchema, type ProjectMetadataSchema } from "../../common"
import { getProjectLongDescription } from "../markdownPages"
import { getRepoStats } from "../repoUtils"
import type { ParsedAssetsResult } from "./common"

const USE_PARRENT_ICON_INDICATOR = "[USE_PARENT_ICON]"

const LOGGER = new NotLog4j("dpl/project")

export class Project {
  public readonly PROJECT_PATH: `${string}/${string}`
  public readonly DOT_DUCK_PATH: `${string}/${string}/.duck`
  public readonly FOLDER_NAME: string
  public readonly type = ProjectType.PROJECT
  public constructor(
    basePath: string, 
    projectFolderName: string,
    public readonly METADATA: ProjectMetadataSchema
  ) {
    this.PROJECT_PATH = `${basePath}/${projectFolderName}`
    this.DOT_DUCK_PATH = `${basePath}/${projectFolderName}/.duck`
    this.FOLDER_NAME = projectFolderName
  }

  public async attachData(
    assetsResult: ParsedAssetsResult,
    currentGroup?: ProjectGroupMetadataSchema
  ) {
    LOGGER.info("attached data into", formatPath(this.PROJECT_PATH))

    const repoStats = await getRepoStats(this.PROJECT_PATH)

    const data: IProjectStat = {
      ...this.METADATA,
      __projectType: ProjectType.PROJECT,
      __createdDate: repoStats.createdDate,
      __lastUpdatedDate: repoStats.lastUpdatedDate,
      pages: assetsResult.mdPages,
      totalCommits: repoStats.totalCommits,
      longDescription: assetsResult.longDescription,
      licence: this.METADATA.licence?.map(it => ({
        ...it,
        // @ts-ignore
        url: LICENSE_REGISTRY.getOrElseThrow(it.name?.toLowerCase())
      }))
    }

    if (data.icon === USE_PARRENT_ICON_INDICATOR && currentGroup?.icon) {
      data.icon = currentGroup.icon
      LOGGER.info("|  Attached icon from parent ->", data.icon)
    }
    
    if (data.banner === USE_PARRENT_ICON_INDICATOR && currentGroup?.banner) {
      data.banner = currentGroup.banner
      LOGGER.info("|  Attached banner from parent ->", data.banner)
    }

    return data
  }
}