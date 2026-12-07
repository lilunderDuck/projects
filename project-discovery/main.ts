import { writeFile } from "../common"
import { ProjectLoader } from "./discovery"

const loader = new ProjectLoader("D:/projects", "./src/public/assets")

writeFile("./discovery.json", await loader.scanForCandidate())