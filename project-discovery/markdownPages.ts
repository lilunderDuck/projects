import path from "node:path"
import { formatPath, getEverythingFrom, readFile, type MarkdownPage } from "../common"
import { LOGGER } from "./discovery"

export function parseOtherMarkdownPage(dotDuckFolderPath: string): MarkdownPage[] {
  const allPages = [{
    name: "Basically",
    content: getProjectLongDescription(dotDuckFolderPath)
  }] as MarkdownPage[]
  
  const otherPages = getEverythingFrom(dotDuckFolderPath)
    // main page, must exclude that out
    .filter(thisThing => !thisThing.includes("description.md"))
    // otherwise grab every markdown file to generate sub-page for each project
    .filter(fileName => fileName.endsWith(".md"))
    .map(fileName => ({
      name: path.basename(fileName),
      content: readFile(`${dotDuckFolderPath}/${fileName}`).asText()
    }))
  // ...

  allPages.push(...otherPages)

  return allPages
}

export function getProjectLongDescription(dotDuckFolderPath: string) {
  const PROJECT_LONG_DESCRIPTION_PATH = `${dotDuckFolderPath}/description.md` as const
  try {
    return readFile(PROJECT_LONG_DESCRIPTION_PATH).asText()
  } catch(error) {
    LOGGER.warn("Could not get the project long description from:", formatPath(PROJECT_LONG_DESCRIPTION_PATH), ". Falling back to empty string -> ''.")
    return ''
  }
}