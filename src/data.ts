import { readFile, type AnyProject } from "../common"

export const PROJECT_DATA = readFile("./src/public/discovery.json").asJSON<AnyProject[]>()