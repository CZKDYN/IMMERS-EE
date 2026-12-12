// A constrained language for corpus-backed synthesis. Braces mark interchangeable
// expressions. An editor must recheck every proposition if the source digest changes.
import { principles } from './principles.ts'

export type Rule = [source: string, expression: string]
type Outline = [lead: string, principle: Rule, detail: Rule]
const self = (expression: string): Rule => ['', expression]
const induction = 'lesson:induction-motor:0'
const slip = 'term:slip'
const line = 'lesson:electrical-transmission:0'
const breaker = 'lesson:circuit-breakers:0'
const solar = 'lesson:solar-cell-operating-principles:0'
const period = 'term:period'
const wind = 'lesson:wind-energy-systems:0'

export const concepts: Record<string, Outline> = {
  ...Object.fromEntries(Object.entries(principles).map(([lesson, [lead, reason, detail, source]]) =>
    ['lesson:' + lesson + ':0', [lead, [source ?? '', reason], self(detail)] as Outline])),
  [slip]: [
    'Slip {measures|expresses} the difference between field speed and rotor speed as a fraction of synchronous speed.',
    [induction, 'The moving field {induces|produces} current in the rotor cage because the field and rotor move at different speeds.'],
    ['formula:induction-slip', 'At a fixed supply frequency in this motor model, greater positive slip {means|corresponds to} lower rotor speed.']],
  [induction]: [
    'Relative motion between the field and rotor {induces|creates} rotor currents that interact with the field to produce torque.',
    [slip, 'In the motoring example, positive slip means that the {rotor turns more slowly than the field|field turns faster than the rotor}.'],
    self('The balanced three-phase supply creates the rotating field in the stator.')],
  'asset:three-phase-induction-motor:rotor': [
    'The rotor core {concentrates|guides} magnetic flux and carries the conducting cage.',
    ['asset:three-phase-induction-motor:cage', 'Current flows through the bars and returns through the end rings.'],
    [induction, 'The induced currents interact with the magnetic field to produce torque.']],
  'asset:dc-motor:commutator': [
    'The split-ring commutator {swaps|reverses} the armature connections every half-turn in this model.',
    ['lesson:dc-motor:0', 'This {reverses|changes the direction of} the current in the loop.'],
    ['lesson:dc-motor:0', 'The torque keeps the same rotational sense except where it falls to zero.']],
  'lesson:single-phase-induction-motor:0': [
    'In the symmetric model, the opposing torques {cancel|balance} at standstill.',
    self('The single winding produces a fixed-axis field that can be resolved into equal forward and backward rotating fields.'),
    self('This model omits auxiliary windings and mechanical acceleration, so it cannot show a complete start.')],
  'lesson:synchronous-motor:0': [
    'The rotor magnetic axis {turns|rotates} at the speed of the stator field.',
    self('In steady motoring, the rotor follows the field with an angular lag.'),
    self('For the round rotor and fixed field strengths shown, normalized torque varies with the sine of that electrical angle.')],
  'lesson:alternator:0': [
    'The rotating field {induces|produces} phase voltages at different points in the same cycle.',
    self('The stationary winding axes are spaced 120 electrical degrees apart in this model.'),
    self('The phase voltages have equal amplitudes and frequencies and sum to zero in the balanced open-circuit example.')],
  'asset:transformer:magnetic_core': [
    'The magnetic core {guides|channels} alternating flux through the three limbs.',
    ['lesson:three-phase-transformer:0', 'Each limb carries both an input and an output winding group.'],
    self('Thin laminations reduce eddy-current losses.')],
  'formula:line-energy-balance': [
    'At fixed sending power and unity power factor, increasing line voltage {reduces|lowers} current and therefore resistive loss.',
    ['term:resistive-loss', 'At fixed resistance the power lost as heat {scales with|is proportional to} the square of current.'],
    self('The received power and dissipated power add up to the sending power in this model.')],
  'term:resistive-loss': [
    'Resistive loss is electrical power {converted to heat|dissipated as heat} by resistance.',
    [line, 'With fixed line resistance, the loss is proportional to the square of current.'],
    ['formula:line-energy-balance', 'At fixed sending power and unity power factor, raising the voltage reduces the current.']],
  'term:fusible-element': [
    'The fusible element {melts|is designed to melt} under specified overcurrent conditions and breaks the current path.',
    ['lesson:fuses:0', 'The intact element connects the ends, while the interrupted state shows a gap.'],
    ['lesson:fuses:0', 'The animation does not predict melting time or specify a rating.']],
  'term:circuit-breaker': [
    'The simulated breaker {interrupts current|breaks the conducting path} by separating its contacts.',
    [breaker, 'When the contacts are together, they form a continuous conducting path.'],
    [breaker, 'A transient arc can form during real interruption, so the ideal gap is a simplification.']],
  'term:protective-relay': [
    'A protective relay {monitors|observes} electrical quantities and signals a response when it recognizes a condition.',
    ['lesson:protective-relays:0', 'The model separates sensing, decision and response.'],
    ['lesson:protective-relays:0', 'Sending a signal and physically interrupting a circuit are different functions.']],
  [period]: [
    'The period is the time {needed|required} for one complete cycle.',
    ['lab:oscilloscope-waveforms:theory', 'The horizontal axis represents relative time, so one cycle spans one period along that axis.'],
    ['formula:waveform-period', 'For a repeating waveform, doubling the frequency halves the period.']],
  'formula:waveform-period': [
    'For a repeating signal, doubling the frequency {halves the period|cuts the period in half}.',
    [period, 'Period and positive frequency are reciprocals, so a higher frequency means less time per cycle.'],
    self('Changing the amplitude alone leaves the period unchanged.')],
  'term:accuracy': [
    'Accuracy {describes|measures} closeness to the reference value.',
    ['term:precision', 'Precision describes how closely repeated readings agree under the same conditions.'],
    self('Readings can cluster tightly while remaining systematically offset from the reference.')],
  'formula:wind-conversion': [
    'With air density, swept area and efficiency fixed, model power {scales with|is proportional to} the cube of wind speed.',
    [wind, 'The blades transfer part of the wind’s kinetic energy to the shaft, which drives electrical conversion.'],
    self('Doubling wind speed gives eight times the model power, but a real turbine’s control curve limits that relationship.')],
  [solar]: [
    'The built-in electric field {helps separate|helps pull apart} the charge carriers generated by light.',
    ['term:photovoltaic-cell', 'This separation occurs at the junction of the semiconductor cell.'],
    self('Absorbed photons can free electrons and leave holes behind.')],
  'lesson:introduction-to-inverters:0': [
    'An inverter {changes|converts} a DC input into an AC output.',
    self('The simulation shows a steady input and a sinusoidal output.'),
    self('The traces describe relative voltages and do not establish the circuit topology or efficiency.')],
}

export const translations: Record<string, Record<'fil' | 'taglish', [string, string, string]>> = {
  'asset:dc-motor:commutator': {
    fil: ['Pinagpapalit ng commutator ang mga koneksiyon ng armature tuwing kalahating ikot.', 'Dahil dito, {bumabaligtad|nagpapalit} ang direksiyon ng kuryente sa kawad.', 'Sa ideal na modelo, iisa ang direksiyon ng torque kapag hindi ito sero.'],
    taglish: ['Bawat half-turn, pinagpapalit ng commutator ang armature connections.', 'Kaya {nagre-reverse|bumabaligtad} ang current sa loop.', 'Sa ideal model, iisa ang direction ng nonzero torque.'],
  },
  'asset:three-phase-induction-motor:rotor': {
    fil: ['Tinitipon ng core ng rotor ang magnetic flux at dala nito ang konduktibong hawla.', 'Sa mga bar dumadaloy ang kuryente at sa mga singsing sa dulo ito bumabalik.', 'Ang ugnayan ng kuryente at magnetic field ang lumilikha ng torque.'],
    taglish: ['Ang rotor core ang nagko-concentrate ng magnetic flux at may dala ng conducting cage.', 'Sa bars dumadaloy ang induced current at sa end rings ito bumabalik.', 'Ang interaction ng induced current at field ang nagbibigay ng torque.'],
  },
  'asset:transformer:magnetic_core': {
    fil: ['Ginagabayan ng core ang salit-salitang magnetic flux sa tatlong sanga.', 'May winding sa bawat sanga para sa pagpasok at paglabas ng enerhiya.', 'Binabawasan ng maninipis na sapin ng bakal ang pagkawala ng enerhiya dahil sa eddy current.'],
    taglish: ['Ang core ang gumagabay sa alternating flux sa tatlong limb.', 'Bawat limb ay may input at output winding group.', 'Nababawasan ang eddy-current losses dahil sa thin steel laminations.'],
  },
  'formula:waveform-period': {
    fil: ['Kapag dinoble ang dalas, {nangangalahati ang tagal|kalahati na lang ang tagal} ng isang buong siklo.', 'Ang period ay katumbas ng isa na hinati sa positibong dalas.', 'Hindi nagbabago ang period kung amplitude lamang ang binago.'],
    taglish: ['Kapag dinoble ang frequency, {kalahati na lang|nangangalahati} ang period.', 'Reciprocal ng positive frequency ang period.', 'Walang epekto sa period ang amplitude lang.'],
  },
  'formula:line-energy-balance': {
    fil: ['Sa pare-parehong ipinadalang power at unity power factor, {bumababa|lumiliit} ang kuryente at pagkawala sa linya kapag itinaas ang boltahe.', 'Kapag pareho ang resistansiya, proporsiyonal sa parisukat ng kuryente ang power na nagiging init.', 'Sa modelong ito, ang natanggap at nawalang power kapag pinagsama ay katumbas ng ipinadalang power.'],
    taglish: ['Kapag fixed ang sending power at unity ang power factor, {mas mababa|mas maliit} ang current at line loss sa mas mataas na voltage.', 'Sa fixed resistance, proportional sa square ng current ang power loss.', 'Ang received power plus power loss ay equal sa sending power sa model.'],
  },
  [slip]: {
    fil: ['Ang slip ay ang agwat ng bilis ng field at rotor na {hinati sa|hinahati sa} synchronous speed.', 'Dahil magkaiba ang bilis ng field at rotor, nagkakaroon ng induced current sa rotor cage.', 'Sa modelong ito, kapag pareho ang supply frequency, bumabagal ang rotor habang lumalaki ang positibong slip.'],
    taglish: ['Ang slip ay ang {difference|agwat} ng field speed at rotor speed, divided by synchronous speed.', 'May induced current sa rotor cage dahil magkaiba ang speed ng field at rotor.', 'Sa fixed supply frequency, mas mabagal ang rotor kapag mas mataas ang positive slip sa model na ito.'],
  },
  [induction]: {
    fil: ['Dahil sa pagkakaiba ng bilis ng field at rotor, may induced current sa rotor na {lumilikha|nagbibigay} ng torque sa pakikipag-ugnayan sa field.', 'Sa halimbawang ito, positibo ang slip kapag mas mabagal ang rotor kaysa sa field.', 'Ang balanseng three-phase supply ang lumilikha ng umiikot na field sa stator.'],
    taglish: ['Kapag magkaiba ang speed ng field at rotor, may induced current sa rotor na {gumagawa|nagbibigay} ng torque kasama ng field.', 'Positive ang slip kapag mas mabilis ang field kaysa sa rotor sa motoring example.', 'Ang balanced three-phase supply ang gumagawa ng rotating field sa stator.'],
  },
  'term:resistive-loss': {
    fil: ['Ang resistive loss ay ang power na {nagiging init|napupunta sa init} dahil sa resistance.', 'Kapag hindi nagbabago ang resistance, ang loss ay proporsiyonal sa parisukat ng current.', 'Sa pare-parehong sending power at unity power factor, bumababa ang current kapag tumataas ang boltahe.'],
    taglish: ['Ang resistive loss ay power na {nagiging heat|napupunta sa heat} dahil sa resistance.', 'Kapag fixed ang resistance, proportional ang loss sa square ng current.', 'Sa fixed sending power at unity power factor, mas mataas na voltage ang katumbas ng mas mababang current.'],
  },
  'term:fusible-element': {
    fil: ['Ang fusible element ay {dinisenyo|ginawa} upang matunaw sa takdang kondisyon ng overcurrent at maputol ang daanan ng current.', 'Sa modelo, may puwang sa daanan kapag naputol na ang elemento.', 'Hindi ipinapakita ang rating o tagal ng pagkatunaw.'],
    taglish: ['Ang fusible element ay {designed|ginawa} para matunaw sa specified overcurrent conditions at maputol ang current path.', 'May gap sa model kapag interrupted na ang element.', 'Walang rating o melting time na ibinibigay ang animation.'],
  },
  [period]: {
    fil: ['Ang period ay ang {oras|tagal} ng isang buong cycle.', 'Oras ang ipinapakita sa pahalang na axis kaya isang period ang sakop ng isang buong cycle.', 'Kapag dinoble ang frequency ng paulit-ulit na signal, nangangalahati ang period.'],
    taglish: ['Ang period ay ang {time|tagal} ng isang full cycle.', 'Relative time ang horizontal axis kaya isang period ang lapad ng isang cycle.', 'Kapag dinoble ang frequency ng repeating signal, kalahati na lang ang period.'],
  },
  'formula:wind-conversion': {
    fil: ['Kapag hindi nagbabago ang density ng hangin, swept area at efficiency, ang power ay {proporsiyonal sa|ayon sa} bilis ng hangin na itinaas sa ikatlong power.', 'Inililipat ng mga blade ang bahagi ng enerhiya ng hangin sa shaft para sa paglikha ng kuryente.', 'Walong ulit ang power sa modelo kapag dinoble ang bilis, ngunit may limitasyon ang control curve ng tunay na turbine.'],
    taglish: ['Kapag fixed ang air density, swept area at efficiency, ang model power ay {proportional sa|ayon sa} cube ng wind speed.', 'Ang blades ang naglilipat ng kinetic energy ng hangin sa shaft para makagawa ng electrical output.', 'Kapag doble ang wind speed, eight times ang model power, pero may limit sa actual turbine dahil sa control curve.'],
  },
}
