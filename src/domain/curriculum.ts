export type Grade = 1 | 2 | 3 | 4 | 5 | 6
export type Field = 'languages' | 'science' | 'ethics' | 'community'

export function phaseFor(grade: Grade): 3 | 4 | 5 {
  if (grade <= 2) return 3
  return grade <= 4 ? 4 : 5
}

interface Entry {
  readonly id: string
  readonly title: string
}
export interface CurriculumLink {
  readonly sourceId: string
  readonly page: number
  readonly grade: Grade
  readonly content: string
  readonly pdaId: string
}
export interface Objective extends Entry {
  readonly role: 'grade' | 'prerequisite' | 'reinforcement' | 'extension' | 'integration'
  readonly references: readonly CurriculumLink[]
}
export interface Activity extends Entry {
  readonly objectiveIds: readonly string[]
  readonly kind:
    'introduction' | 'visual' | 'example' | 'guided' | 'practice' | 'assessment' | 'review'
  readonly resourceId: string
}
export interface Lesson extends Entry {
  readonly prerequisiteLessonIds: readonly string[]
  readonly activities: readonly Activity[]
}
export interface Topic extends Entry {
  readonly objectives: readonly Objective[]
  readonly prerequisiteTopicIds: readonly string[]
  readonly lessons: readonly Lesson[]
}
export interface Unit extends Entry {
  readonly topics: readonly Topic[]
}
export interface World extends Entry {
  readonly unitIds: readonly string[]
}
export interface Course extends Entry {
  readonly schemaVersion: 1
  readonly grade: Grade
  readonly field: Field
  readonly areaId: string
  readonly units: readonly Unit[]
  readonly worlds: readonly World[]
}
