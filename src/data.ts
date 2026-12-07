import { readFile, type AnyProject, type AnyProjectStat } from "../common"

export const PROJECT_DATA = readFile("./discovery.json").asJSON<AnyProjectStat[]>()