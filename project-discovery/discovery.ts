import { readdirSync } from "node:fs"
// ...
import { ensureDirExist, formatPath, isFileOrDirExist, NotLog4j, panic, ProjectGroupMetadata, ProjectMetadata, ProjectType, readFile, removeDir, type AnyProject, type ProjectGroupMetadataSchema } from "../common"
import { type AnyProjectStat } from "../common"
import { GroupedProject, parseMetadata, processAssets, Project, type GroupedProjectDiscoveryFn } from "./type"

export const LOGGER = new NotLog4j("dpl") // duck's project loader, short-handed

export class ProjectLoader {
  public readonly CANDIDATE: AnyProjectStat[] = []
  constructor(
    protected readonly TARGET_PATH: string,
    protected readonly ASSETS_OUTPUT_PATH: string
  ) {
    removeDir(this.ASSETS_OUTPUT_PATH)
    ensureDirExist(this.ASSETS_OUTPUT_PATH)
  }
  
  public scanForCandidate() {
    LOGGER.info("Discovering", formatPath(this.TARGET_PATH))
    return this.discover(this.TARGET_PATH)
  }

  protected async discover(targetPath: string, baseGroup?: ProjectGroupMetadataSchema) {
    const task: Promise<AnyProjectStat>[] = []
    for (const folderName of readdirSync(targetPath)) {
      if (folderName === ".duck") continue

      const metadata = this.parseMetadata(targetPath, folderName)
      if (!metadata) continue

      if (!isFileOrDirExist(`${metadata.DOT_DUCK_PATH}/metadata.json`)) {
        LOGGER.warn(".duck metadata folder does not exist at", formatPath(metadata.PROJECT_PATH), ". Skipping...")
        continue
      }

      const markdownPages = processAssets(metadata.DOT_DUCK_PATH, metadata.METADATA)

      switch(metadata.type) {
        case ProjectType.GROUP:
          task.push(metadata.attachData(
            markdownPages, 
            ((groupStat) => this.discover(metadata.PROJECT_PATH, groupStat)) as GroupedProjectDiscoveryFn
          ))
        break
          
        case ProjectType.PROJECT:
          task.push(metadata.attachData(markdownPages, baseGroup))
        break

        default: throw panic("project type not handled or invalid:", metadata)
      }
    }
    
    return await Promise.all(task)
  }

  protected parseMetadata(basePath: string, folderName: string) {
    try {
      const metadata = readFile(`${basePath}/${folderName}/.duck/metadata.json`).asJSON<AnyProject>()
      if (metadata?.type === "group" && parseMetadata(ProjectGroupMetadata, metadata)) {
        return new GroupedProject(basePath, folderName, metadata)
      }

      if (parseMetadata(ProjectMetadata, metadata)) {
        return new Project(basePath, folderName, metadata)
      }
    } catch(error) {
      LOGGER.warn("missing project metadata.json on .duck folder at", formatPath(`${basePath}/${folderName}`), ". Skipping...")
    }

    return null
  }
}