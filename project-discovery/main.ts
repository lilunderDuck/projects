import { writeFile } from "../common"
import { ProjectLoader } from "./discovery"

const loader = new ProjectLoader("D:/projects", "./src/public/assets")
await loader.scanForCandidate()

writeFile("./discovery.json", loader.CANDIDATE)