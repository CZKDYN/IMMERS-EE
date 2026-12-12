// Each entry is grounded in the lesson's operating-principle passage. A different
// source for a supporting sentence is explicit and checked against the same lock.
type Explanation = [lead: string, reason: string, detail: string, reasonSource?: string]
export const principles: Record<string, Explanation> = {
  'dc-motor': [
    'A current loop in a magnetic field {experiences|can develop} torque.',
    'The split ring reverses the current in the loop every half-turn.',
    'In this ideal motor, torque keeps the same rotational sense except at the angles where it vanishes.'],
  'electrical-generator': [
    'Rotating a loop in the field {changes|varies} its flux linkage and induces a voltage.',
    'The induced voltage depends on how fast that linkage changes.',
    'The ideal resistive load receives the mechanical input power because the model neglects internal losses.',
    'term:magnetic-flux'],
  'single-phase-transformer': [
    'Both windings {link|share} the changing flux in the core, which induces a voltage in each winding.',
    'In the ideal model, the secondary-to-primary voltage ratio equals the secondary-to-primary turns ratio.',
    'The output frequency stays the same as the input frequency.',
    'term:turns-ratio'],
  'three-phase-transformer': [
    'The three limbs {share|use common} magnetic return paths in the balanced model.',
    'The phase fluxes are equally spaced in angle and add to zero at each instant.',
    'This representation omits leakage flux and saturation.'],
  'introduction-to-power-systems': [
    'A power network {connects|links} generators to consumers.',
    'Transmission carries energy in bulk from generation toward points of delivery or transformation.',
    'Distribution shares the supply locally, and consumers convert the energy to other forms.',
    'term:transmission'],
  'power-generation': [
    'Generation {converts|transforms} energy from another form into electrical energy.',
    'Moving water or wind can drive a generator through a shaft, while a photovoltaic cell uses light directly.',
    'An energy balance includes both the electrical output and energy retained in other forms.'],
  'electrical-transmission': [
    'A resistive line {dissipates|loses} power in proportion to the square of its current.',
    'The resistance converts electrical energy into heat.',
    'The model keeps sending power and resistance fixed and assumes voltage and current are aligned.',
    'term:resistive-loss'],
  'electrical-distribution': [
    'Distribution {delivers|brings} electricity from the regional supply to local consumers.',
    'Several branches share one supply in this example.',
    'For the steady, lossless snapshot, the branch powers add up to the supply power.'],
  'electrical-substations': [
    'A substation {joins|connects} parts of an electrical network.',
    'Interconnected circuits can exchange power at a site where voltage can also be transformed.',
    'The model uses collection points for groups of paths and transformers to represent changes in voltage.',
    'term:substation'],
  'transmission-towers-and-insulators': [
    'The tower {holds up|supports} the span while the insulator opposes charge transfer.',
    'The insulating support also carries mechanical force between line and frame.',
    'The field overlay illustrates the effect of potential difference without predicting field strength.'],
  'distribution-transformers': [
    'A distribution transformer {transfers|passes} energy to a different voltage level.',
    'A changing magnetic flux links the two winding groups inside the housing.',
    'The ideal model gives equal input and output power.'],
  'introduction-to-power-quality': [
    'Power quality {compares|relates} the observed waveform to an expected reference.',
    'A harmonic adds a component at an integer multiple of the fundamental frequency and can change the waveform shape.',
    'The normalized traces also show a dip and an interruption without specifying equipment thresholds.',
    'term:harmonic'],
  'fundamentals-of-electrical-protection': [
    'Protection {limits|reduces} the effects of an abnormal condition by isolating the affected region when appropriate.',
    'Selective protection aims to keep unaffected parts in service where possible.',
    'An interruption on a shared path can affect several branches.',
    'term:selectivity'],
  'circuit-breakers': [
    'The virtual breaker {opens|interrupts} the conducting path by separating contacts.',
    'With the contacts together, the path is continuous.',
    'An arc can form in a real interruption, which the ideal gap does not capture.'],
  fuses: [
    'A fuse {interrupts|breaks} a current path when its conducting element melts.',
    'The element is designed to melt under specified overcurrent conditions.',
    'The model shows continuity and a gap without predicting melting time.',
    'term:fusible-element'],
  'protective-relays': [
    'A relay {observes|monitors} signals and can request a response to a recognized condition.',
    'The diagram separates sensing from decision and response.',
    'The relay signal and the physical interruption have distinct roles.'],
  'surge-protection-devices': [
    'Surge protection {aims|is intended} to limit certain transient overvoltages.',
    'A surge is a short-lived departure from ordinary electrical conditions.',
    'The viewer compares two pulse heights on the same baseline without specifying a real rating.',
    'term:surge'],
  'grounding-and-bonding-concepts': [
    'Bonding {links|connects} conductive parts to reduce potential differences, while grounding provides an earth reference or path.',
    'Electrical continuity helps bonded parts stay near a common potential.',
    'The reference plane illustrates purpose only.'],
  'overcurrent-and-fault-concepts': [
    'Overcurrent means current {above|beyond} an expected or allowed level, whereas a fault describes an unintended electrical condition.',
    'Overload can occur on the intended path, while a fault can create another path.',
    'The diagram does not predict the magnitude or timing of an event.'],
  'protection-coordination-fundamentals': [
    'Coordination {relates|connects} the actions of different protective devices.',
    'Selectivity aims to isolate the affected part while keeping service elsewhere when possible.',
    'When a shared path is interrupted in the comparison, an unrelated branch also loses supply.',
    'term:selectivity'],
  'solar-photovoltaic-systems': [
    'Panel cells {convert|transform} some incident light energy into electrical energy.',
    'The junction in a photovoltaic cell helps separate charge carriers generated by light.',
    'The lab fixes panel area, temperature and relative efficiency.',
    'term:photovoltaic-cell'],
  'wind-energy-systems': [
    'Wind {transfers|delivers} part of its kinetic energy to the shaft through the blades.',
    'At fixed density, swept area and efficiency, relative power varies with the cube of relative wind speed.',
    'The animated blades do not model a real speed controller.',
    'lab:wind-conversion:theory'],
  'hydroelectric-energy': [
    'Moving water {drives|turns} a runner that passes mechanical energy to a generator through a shaft.',
    'The runner receives energy from flowing water and transfers rotation to the shaft.',
    'The available drop and conversion factor stay fixed in the model.',
    'term:turbine-runner'],
  'geothermal-energy': [
    'Geothermal systems {draw on|use} heat stored inside Earth.',
    'The heat can serve a direct use or supply a process that generates electricity.',
    'In the electrical path a heat engine supplies mechanical input to the generator.'],
  'battery-energy-storage-concepts': [
    'A battery {stores|retains} energy chemically and can later supply part of it as electrical output.',
    'The simulation accounts for inputs, outputs and losses using normalized energy.',
    'A positive net balance raises the stored value, and a negative balance lowers it.',
    'term:stored-energy'],
  'renewable-energy-conversion': [
    'Renewable energy conversion {changes|alters} the form or location of part of the input energy.',
    'Wind can turn a rotor, while photovoltaic conversion uses a semiconductor.',
    'Direct use of geothermal heat can skip electrical conversion.'],
  'electrical-measurement-fundamentals': [
    'A measurement {pairs|combines} a numerical value with a unit.',
    'Potential difference uses volts, current uses amperes and resistance uses ohms.',
    'The activity uses synthetic samples and a different bar scale for each quantity.'],
  voltmeter: [
    'A voltmeter {reports|shows} potential difference in volts.',
    'A volt represents a joule of energy difference per coulomb of charge.',
    'Changing the selector changes a supplied dataset in this model.'],
  ammeter: [
    'An ammeter {indicates|reports} current in amperes.',
    'An ampere represents a coulomb of charge per second.',
    'The display in this lesson uses synthetic samples.'],
  ohmmeter: [
    'An ohmmeter {reports|displays} resistance in ohms.',
    'For an ideal linear element with nonzero current, divide potential difference by current to obtain resistance.',
    'The display uses fictional readings from a fixed dataset.'],
  'digital-multimeter': [
    'A digital multimeter {combines|brings together} several measurement functions.',
    'A number on its own can be ambiguous because the selected mode determines the quantity being displayed.',
    'The simulated modes show voltage, current and resistance with their units.'],
  oscilloscope: [
    'An oscilloscope {plots|displays} a changing signal against time.',
    'The vertical scale shows normalized amplitude and the horizontal scale shows relative time.',
    'Raising the frequency puts more cycles in the same time window.',
    'lab:oscilloscope-waveforms:theory'],
  wattmeter: [
    'A wattmeter {measures|reports} real power.',
    'Power factor relates average power to apparent power and equals the cosine of the phase difference in this sinusoidal study.',
    'The product of RMS voltage and RMS current alone gives apparent power.',
    'term:power-factor'],
  'measurement-accuracy-and-uncertainty': [
    'Accuracy {describes|expresses} closeness to a reference, while repeatability concerns scatter.',
    'A tight cluster can still be offset from the reference.',
    'The illustrated band extends one standard error on either side of the mean under the independent-sampling assumption.',
    'term:accuracy'],
}
