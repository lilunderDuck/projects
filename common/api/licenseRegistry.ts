import { createRegistry } from "../registry"

export const LICENSE_REGISTRY = createRegistry({
  mit: "https://opensource.org/license/mit",
  "all right reserved": "https://en.wikipedia.org/wiki/All_rights_reserved",
  "cc by 4.0": "https://creativecommons.org/licenses/by/4.0/deed.en"
})