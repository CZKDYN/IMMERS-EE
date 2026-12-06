import type { ComponentStudy } from './types'

export const additionalAssessments: Record<string, ComponentStudy> = {
  'electrical-generator': { slug: 'electrical-generator', pose: 'cutaway', questions: [
    { prompt: 'Select the loop in which the model shows an induced voltage.', accepts: ['loop'], explanation: 'Changing flux linkage induces a voltage in the rotating loop.' },
    { prompt: 'Select the rings that maintain connection to the rotating loop.', accepts: ['slip_rings'], explanation: 'Slip rings connect the rotating loop to brushes without switching connections each half turn.' },
  ] },
  'three-phase-transformer': { slug: 'transformer', pose: 'cutaway', questions: [
    { prompt: 'Select the magnetic path that links the winding groups.', accepts: ['magnetic_core'], explanation: 'The core links the magnetic flux between the associated primary and secondary windings.' },
    { prompt: 'Select the large oil reservoir above the main tank.', accepts: ['oil_conservator'], explanation: 'The conservator provides space for volume changes in the main insulating oil.' },
  ] },
  'distribution-transformers': { slug: 'distribution-transformer', pose: 'cutaway', questions: [
    { prompt: 'Select the material around the active assembly that represents electrical insulation and heat transfer.', accepts: ['oil'], explanation: 'The oil surrounding the active assembly provides both insulation and a path for heat transfer.' },
    { prompt: 'Select the winding that receives the input in the conceptual system.', accepts: ['primary'], explanation: 'The primary receives the input. The secondary obtains its induced voltage through the shared flux.' },
  ] },
}
