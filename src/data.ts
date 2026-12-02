import { readFile, type AnyProject } from "../common"

export const PROJECT_DATA = readFile("./discovery.json").asJSON<AnyProject[]>()