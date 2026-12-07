import { formatPath, NotLog4j, ProjectType, type IProjectGroupStat, type IProjectStat, type MarkdownPage, type ProjectGroupMetadataSchema } from "../../common"
import { getProjectLongDescription } from "../markdownPages"
import type { ParsedAssetsResult } from "./common"

export type GroupedProjectDiscoveryFn = (thisGroupStat: IProjectGroupStat) => Promise<IProjectStat[]>

const LOGGER = new NotLog4j("dpl/grouped")

export class GroupedProject {
  public readonly PROJECT_PATH: `${string}/${string}`
  public readonly DOT_DUCK_PATH: `${string}/${string}/.duck`
  public readonly FOLDER_NAME: string
  public readonly type = ProjectType.GROUP
  public constructor(
    basePath: string, 
    projectFolderName: string,
    public readonly METADATA: ProjectGroupMetadataSchema
  ) {
    this.PROJECT_PATH = `${basePath}/${projectFolderName}`
    this.DOT_DUCK_PATH = `${basePath}/${projectFolderName}/.duck`
    this.FOLDER_NAME = projectFolderName
  }

  public async attachData(
    assetsResult: ParsedAssetsResult, 
    discovery: GroupedProjectDiscoveryFn
  ) {
    LOGGER.info("attached data into", formatPath(this.PROJECT_PATH))

    const data: IProjectGroupStat = {
      ...this.METADATA,
      __projectType: ProjectType.GROUP,
      longDescription: assetsResult.longDescription,
      pages: assetsResult.mdPages,
      projects: []
    }

    LOGGER.info("calling discovery from", formatPath(this.PROJECT_PATH))
    data.projects = await discovery(data)

    return data
  }
}