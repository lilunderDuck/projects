import { createHighlighter } from 'shiki'
import hast from "hast"
import { panic } from '../common'

export const highlighter = await createHighlighter({
  themes: ["catppuccin-frappe"],
  langs: ["typescript", "javascript", "gdscript", "java"],
})

export const BUN_MARKDOWN_OPTIONS = {
  link(children, meta) {
    return `<a href="${meta.href}" target="_blank">${children}</a>`
  },
  paragraph: (children) => `<p class="md_p">${children}</p>`,
  heading(children, meta) {
    return `<h${meta.level}>${children}</h${meta.level}>`
  },
  list(children, meta) {
    const component = meta.ordered ? "ol" : "ul"
    return `<${component} class="md_list">${children}</${component}>`
  },
  listItem(children, meta) {
    return `<li>${children}</li>`
  },
  code(children, meta) {
    if (!meta?.language) {
      return `<pre class="md_codeBlock">${children}</pre>`
    }

    return `<pre class="md_codeBlock" data-lang="${meta?.language}">${children}</pre>`
  },
  image(children, meta) {
    if (meta.src.includes("./assets/")) {
      meta.src = meta.src.replace("./assets/", `${import.meta.env.BASE_URL}assets/`)
    }
    return `<img class="md_img" loading="lazy" src="${meta.src}" alt="${meta.title}"></img>`
  },
} satisfies Bun.markdown.RenderCallbacks