import { additionalAssessments } from './additionalAssessments'
import { laboratories, laboratoryPath } from './catalog'

const pairedEquipment: Record<string, string> = {
  'transmission-towers-and-insulators': 'transmission-loss',
  'digital-multimeter': 'synthetic-measurement',
}

export function assessmentPathForLesson(id: string) {
  if (Object.hasOwn(additionalAssessments, id)) return '/components/' + id
  const lab = pairedEquipment[id] ?? laboratories.find(item => item.lesson === id)?.id
  return lab ? laboratoryPath(lab) + '/assessment' : undefined
}
