import type { ZodObject } from "zod"
import path from "node:path"
import { copyFileSync, readdirSync, readFileSync } from "node:fs"
// ...
import { isFileOrDirExist } from "../files"
import { parseOtherMarkdownPage } from "../markdownPages"
import type { AnyProject, MarkdownPage } from "../../common"
import { createHash } from "node:crypto"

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
}

export function processAssets<T extends AnyProject>(dotDuckPath: string, metadata: T): ParsedAssetsResult {
  const otherMarkdownPages = parseOtherMarkdownPage(dotDuckPath)

  const DOT_DUCK_ASSETS_PATH = `${dotDuckPath}/assets`
  if (!isFileOrDirExist(DOT_DUCK_ASSETS_PATH)) {
    return { mdPages: otherMarkdownPages }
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
    }
  }

  return { mdPages: otherMarkdownPages }
}

const USE_PARRENT_ICON_INDICATOR = "[USE_PARENT_ICON]"

function copyAssetIfNeeds(dotDuckPath: string, iconName?: string) {
  if (!iconName || iconName === USE_PARRENT_ICON_INDICATOR) {
    return iconName // don't copy
  }

  const fileToCopy = `${dotDuckPath}/assets/${iconName}`
  const ext = path.extname(iconName)
  // good enough hash for filename, don't @me.
  const noDuplicate = createHash('md5').update(readFileSync(fileToCopy)).digest('hex').substring(0, 10)
  const outputFile = `${noDuplicate}${ext}`

  copyFileSync(fileToCopy, `./src/public/assets/${outputFile}`)
  return outputFile
}