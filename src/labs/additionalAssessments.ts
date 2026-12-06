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
  'single-phase-induction-motor': { slug: 'single-phase-induction-motor', pose: 'cutaway', questions: [
    { prompt: 'Locate the winding that produces the pulsating field in the main-winding-only study.', accepts: ['section_winding_main'], explanation: 'The main winding gives the idealized pulsating field. The hardware includes a second winding that the isolated study omits.' },
    { pose: 'assembled', prompt: 'Locate the element that shifts current phase in the auxiliary branch of this hardware example.', accepts: ['capacitor'], explanation: 'The illustrated capacitor shifts the auxiliary winding current. The displaced winding and its phase shift help create starting torque.' },
  ] },
  'dc-motor': { slug: 'dc-motor', pose: 'cutaway', questions: [
    { prompt: 'Select the segmented part that reverses the armature connection each half-turn in this simplified motor.', accepts: ['commutator'], explanation: 'The commutator turns with the rotor. Its copper segments exchange the armature connections as they pass the brushes.' },
    { prompt: 'Select the stationary contacts that feed current to the turning segments.', accepts: ['brushes'], explanation: 'The brushes maintain sliding contact while the commutator segments rotate underneath them.' },
  ] },
  'synchronous-motor': { slug: 'synchronous-motor', pose: 'cutaway', questions: [
    { prompt: 'Select the winding that establishes magnetic poles on the rotating assembly.', accepts: ['rotor_coil'], explanation: 'In this wound-rotor example the excitation winding creates the rotor poles. The revolving stator field and rotor turn at the same steady speed.' },
    { prompt: 'Select any fixed winding group that contributes to the revolving field.', accepts: ['section_phase_a', 'section_phase_b', 'section_phase_c'], explanation: 'The three stationary phase groups contribute to the stator field. They stay fixed while their combined magnetic field revolves.' },
  ] },
  alternator: { slug: 'alternator', pose: 'cutaway', questions: [
    { prompt: 'Select any stationary winding group in which the model develops a phase voltage.', accepts: ['section_phase_a', 'section_phase_b', 'section_phase_c'], explanation: 'The rotor field changes the flux linkage of each stationary phase. Their positions give different electrical phase angles.' },
    { prompt: 'Select the part that transfers mechanical input to the magnetic rotor.', accepts: ['shaft'], explanation: 'The shaft carries mechanical input. The rotor field then sweeps through the stationary windings.' },
  ] },
  fuses: { slug: 'fuse', pose: 'cutaway', questions: [
    { prompt: 'Select the conducting assembly that includes the portion designed to melt under excessive current.', accepts: ['element'], explanation: 'The fusible element is part of the conducting path. Its interruption changes continuity in the model.' },
    { prompt: 'Select the granular material surrounding the conducting assembly.', accepts: ['filler'], explanation: 'The mineral filler surrounds the element in this cartridge example and helps control the interruption region.' },
  ] },
  'surge-protection-devices': { slug: 'surge-protection-device', pose: 'cutaway', questions: [
    { prompt: 'Select the nonlinear stack that represents the more conductive path during the model’s transient.', accepts: ['discs'], explanation: 'Metal-oxide discs conduct much more strongly at elevated voltage in the conceptual example.' },
    { prompt: 'Select the insulating exterior that gives the model an extended surface path.', accepts: ['section_housing'], explanation: 'External sheds lengthen the path along the housing surface. The disc stack represents the internal nonlinear electrical behavior.' },
  ] },
  voltmeter: { slug: 'voltmeter', pose: 'cutaway', questions: [
    { prompt: 'Select the stage that represents conversion of a conditioned voltage signal to a numerical value.', accepts: ['digitizer'], explanation: 'The digitizer represents the conversion stage. Conditioning prepares the conceptual signal before it reaches that stage.' },
    { prompt: 'Select the stage that prepares the signal before conversion.', accepts: ['conditioning'], explanation: 'The conditioning network represents preparing the input for conversion. Its function differs from the display, which presents the numerical result.' },
  ] },
  ammeter: { slug: 'ammeter', pose: 'cutaway', questions: [
    { prompt: 'Select the part that lets the model represent current through a voltage developed across a known resistance.', accepts: ['shunt'], explanation: 'The shunt represents the current-sensing element. A voltage across a known resistance can indicate current by Ohm’s law.' },
    { prompt: 'Select the electronic stage that sends the already converted reading to the display.', accepts: ['driver'], explanation: 'The driver presents the converted result. The shunt and conversion board represent earlier stages in the signal path.' },
  ] },
  ohmmeter: { slug: 'ohmmeter', pose: 'cutaway', questions: [
    { prompt: 'Select the group that represents known resistances for comparison with a synthetic unknown.', accepts: ['reference'], explanation: 'The reference group represents known resistor values. The classroom model uses them to illustrate how a measurement can be compared against a reference.' },
    { prompt: 'Select the conversion stage that turns the fictional result into the value shown in ohms.', accepts: ['processor'], explanation: 'The processor represents calculating a reading once the comparison is available. The display presents the resulting number and unit.' },
  ] },
  wattmeter: { slug: 'wattmeter', pose: 'cutaway', questions: [
    { prompt: 'Select the block that combines RMS voltage, RMS current and power factor into average power.', accepts: ['compute'], explanation: 'The computation block combines the inputs. For the sinusoidal scenario, average power equals RMS voltage times RMS current times power factor.' },
    { prompt: 'Select the stage that represents the quantity measured in amperes before it enters the calculation.', accepts: ['current'], explanation: 'The current stage supplies the RMS current term. The result of the complete calculation is measured in watts.' },
  ] },
  'solar-cell-operating-principles': { slug: 'solar-cell-operating-principles', pose: 'cutaway', questions: [
    { prompt: 'Select the region where the built-in field helps separate generated charge carriers.', accepts: ['junction'], explanation: 'The built-in field of the junction helps separate photogenerated electrons and holes in this model.' },
    { prompt: 'Select the surface structure that collects charge while leaving space for light to reach the cell.', accepts: ['section_grid'], explanation: 'The front grid combines charge collection with exposed area for incoming light. It has a different role from the antireflection coating.' },
  ] },
  'hydroelectric-energy': { slug: 'hydroelectric-energy', pose: 'cutaway', questions: [
    { prompt: 'Select the part that first turns as flowing water transfers energy to the machine.', accepts: ['runner'], explanation: 'The turbine runner extracts mechanical energy from the flow. The shared shaft carries the rotation to the generator.' },
    { prompt: 'Select the stationary electrical windings after the mechanical transfer through the shaft.', accepts: ['stator'], explanation: 'The generator stator represents the stationary output windings. The turning rotor changes their flux linkage.' },
  ] },
  'battery-energy-storage-concepts': { slug: 'battery-energy-storage-concepts', pose: 'cutaway', questions: [
    { prompt: 'Select the individual storage units exposed in the sample module.', accepts: ['cells'], explanation: 'The visible cell bodies make up the sample module. Several modules contribute to the modeled aggregate energy store.' },
    { prompt: 'Select the device that indicates the normalized stored fraction without storing energy itself.', accepts: ['display'], explanation: 'The display reports the state of the fictional energy account. The battery cells are the storage elements.' },
  ] },
}
