import { pilots } from './pilots'
import { arithmeticActivities } from './lessons'

export const activities = [...pilots, ...arithmeticActivities]
export const activityFor = (id: string) => activities.find((activity) => activity.id === id)
