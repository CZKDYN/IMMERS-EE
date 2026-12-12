const folders: Record<string, string> = {
  'induction-motor': 'three-phase-induction-motor',
  'distribution-transformers': 'distribution-transformer',
  'circuit-breakers': 'circuit-breaker',
  fuses: 'fuse',
  'protective-relays': 'protective-relay',
  'surge-protection-devices': 'surge-protection-device',
  'electrical-substations': 'electrical-substation',
  'transmission-towers-and-insulators': 'transmission-tower',
}

export function lessonPreview(id: string, level: string) {
  if (id === 'three-phase-transformer') return '/models/transformer/transformer-assembled.webp'
  if (level === 'VIS lesson') return '/simulation-labs/' + id + '.webp'
  if (level === '3D lesson') return '/models/' + (folders[id] ?? id) + '/assembled.webp'
  return '/images/circuits.webp'
}
