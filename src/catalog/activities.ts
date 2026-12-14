import { pilots } from './pilots'
import { arithmeticActivities, complementLessons } from './lessons'

export const activities = [...pilots, ...arithmeticActivities, ...complementLessons]
export const activityFor = (id: string) => activities.find((activity) => activity.id === id)
