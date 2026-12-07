import type { ZodObject } from "zod"
import path from "node:path"
import { copyFileSync, readdirSync } from "node:fs"
// ...
import { isFileOrDirExist, readFile } from "../files"
import { getProjectLongDescription, parseOtherMarkdownPage } from "../markdownPages"
import type { AnyProject, MarkdownPage } from "../../common"

export interface ProjectTypeEventLifeCycle<T> {
  type: number
  parseMetadata(): T
  attachData(data: T): Promise<T>
}

export function parseMetadata<T extends ZodObject>(ofSchema: T, someMetadata: any): someMetadata is T {
  const containsError = ofSchema.safeParse(someMetadata).error
  if (containsError) {
    // TODO: print the error here?
    return false
  }

  return true
}

export type ParsedAssetsResult = {
  mdPages: MarkdownPage[]
  longDescription: string
}

export function processAssets<T extends AnyProject>(dotDuckPath: string, metadata: T): ParsedAssetsResult {
  const otherMarkdownPages = parseOtherMarkdownPage(dotDuckPath)
  let longDescription = getProjectLongDescription(dotDuckPath)

  const DOT_DUCK_ASSETS_PATH = `${dotDuckPath}/assets`
  if (!isFileOrDirExist(DOT_DUCK_ASSETS_PATH)) {
    return { mdPages: otherMarkdownPages, longDescription }
  }

  const processedAssets = new Map<string, string>()
  const newIconFilename = copyAssetIfNeeds(dotDuckPath, metadata.icon)!
  const newBannerFilename = copyAssetIfNeeds(dotDuckPath, metadata.banner)

  processedAssets.set(metadata.icon, newIconFilename)
  metadata.icon = newIconFilename

  if (newBannerFilename && metadata.banner) { // another check here to make typescript happy
    processedAssets.set(metadata.banner, newBannerFilename)
    metadata.banner = newBannerFilename
  }

  if (dotDuckPath.includes('mihoshiho-decomp')) {
    console.log("break")
  }

  for (const filename of readdirSync(DOT_DUCK_ASSETS_PATH, { recursive: true, encoding: "utf-8" })) {
    if (processedAssets.has(filename)) continue

    const newFilename = copyAssetIfNeeds(dotDuckPath, filename)!
    processedAssets.set(filename, newFilename)
  }

  // since we're renaming file in the above loop, all path links to the assets
  // is broken, so we have this loop to fix as well.
  for (const markdownPage of otherMarkdownPages) {
    for (const [oldFilename, newFilename] of processedAssets) {
      markdownPage.content = markdownPage.content.replaceAll(oldFilename, newFilename)
      console.log(oldFilename, "->", newFilename)
    }
  }

  if (longDescription !== "") {
    for (const [oldFilename, newFilename] of processedAssets) {
      longDescription = longDescription.replaceAll(oldFilename, newFilename)
    }
  }

  return { mdPages: otherMarkdownPages, longDescription }
}

const USE_PARRENT_ICON_INDICATOR = "[USE_PARENT_ICON]"

function copyAssetIfNeeds(dotDuckPath: string, iconName?: string) {
  if (!iconName || iconName === USE_PARRENT_ICON_INDICATOR) {
    return iconName // don't copy
  }

  const ext = path.extname(iconName)
  const noDuplicate = Math.random().toString(36).substring(2, 10)
  const outputFile = `${noDuplicate}${ext}`

  copyFileSync(`${dotDuckPath}/assets/${iconName}`, `./src/public/assets/${outputFile}`)
  return outputFile
}