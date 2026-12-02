import { ProjectLoader } from "./discovery"
import { writeFile } from "./files"

const loader = new ProjectLoader("D:/projects")
await loader.scanForCandidate()
writeFile("./discovery.json", loader.CANDIDATE)