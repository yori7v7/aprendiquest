import { activityFor } from '../catalog/activities'
import { resolvePath } from './paths'

export * from './paths'

export function resolve(hash: string) {
  return resolvePath(hash, activityFor)
}
