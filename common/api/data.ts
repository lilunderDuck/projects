import * as z from "zod"
import { nonEmptyString, unionOf } from "../jsonValidate"

type LicenceNameNone = null

const licenceSchema = z.object({
  name: nonEmptyString().or(z.literal(null)),
  why: nonEmptyString().optional()
})

export const ProjectMetadata = z.object({
  type: unionOf("private", "public"),
  status: unionOf("active", "paused", "completed", "stopped"),
  title: nonEmptyString(),
  id: nonEmptyString(),
  repoUrl: nonEmptyString().optional(),
  description: nonEmptyString(),
  icon: nonEmptyString(),
  banner: nonEmptyString().optional(),
  licence: z.array(licenceSchema).optional()
}, "Project metadata must be an object")

export const ProjectGroupMetadata = z.object({
  type: unionOf("group"),
  title: nonEmptyString(),
  id: nonEmptyString(),
  description: nonEmptyString(),
  icon: nonEmptyString(),
  banner: nonEmptyString().optional(),
}, "Project group metadata must be an object")

export type ProjectMetadataSchema = z.infer<typeof ProjectMetadata>
export type ProjectGroupMetadataSchema = z.infer<typeof ProjectGroupMetadata>
export type AnyProject = 
  ProjectGroupMetadataSchema | 
  ProjectMetadataSchema

export const enum ProjectType {
  PROJECT,
  GROUP
}

export type MarkdownPage = { path: string, content: string }

export interface IBaseProjectStat {
  __projectType: ProjectType
  longDescription: string
  pages: MarkdownPage[]
}

export interface IProjectStat extends IBaseProjectStat, Omit<ProjectMetadataSchema, "licence"> {
  __projectType: ProjectType.PROJECT
  __createdDate: string
  __lastUpdatedDate: string
  totalCommits: number
  licence?: (z.infer<typeof licenceSchema> & {
    url: string
  })[]
}

export interface IProjectGroupStat extends IBaseProjectStat, ProjectGroupMetadataSchema {
  __projectType: ProjectType.GROUP
  projects: IProjectStat[]
}

export type AnyProjectStat = 
  IProjectStat |
  IProjectGroupStat