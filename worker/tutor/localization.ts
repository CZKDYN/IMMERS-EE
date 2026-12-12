import type { TutorLanguage } from '../../src/tutor/contracts.ts'
import type { Passage } from './search.ts'

type LocalizedPassage = { source: string; fil: string; taglish: string }

// These translations follow the complete source excerpt. A changed source must be reviewed again.
export const localizedPassages: Readonly<Record<string, LocalizedPassage>> = {
  'term:resistive-loss': {
    source: 'Power converted to heat by resistance. The modeled loss is current squared times resistance.',
    fil: 'Ang resistive loss ay ang power na nagiging init dahil sa resistansiya. Sa modelong ito, makukuha ang pagkawala ng power sa pagmultiplika ng parisukat ng current sa resistansiya.',
    taglish: 'Ang resistive loss ay power na nagiging heat dahil sa resistance. Sa model na ito, ang power loss ay current squared times resistance.',
  },
  'term:slip': {
    source: 'The difference between synchronous field speed and rotor speed divided by synchronous speed. Positive slip in the motoring examples means the rotor turns more slowly than the field.',
    fil: 'Ang slip ay ang diperensiya ng synchronous field speed at rotor speed na hinati sa synchronous speed. Kapag positibo ang slip sa mga halimbawa ng pagpapatakbo bilang motor, mas mabagal ang ikot ng rotor kaysa sa magnetic field.',
    taglish: 'Ang slip ay ang difference ng synchronous field speed at rotor speed, divided by synchronous speed. Kapag positive ang slip sa motoring examples, mas mabagal umikot ang rotor kaysa sa magnetic field.',
  },
  'lesson:induction-motor:0': {
    source: 'A balanced three-phase supply produces a rotating magnetic field in the stator. Relative motion induces currents in the squirrel-cage rotor. Their interaction with the magnetic field produces torque. Positive slip means the field rotates faster than the rotor.',
    fil: 'Ang balanseng three-phase supply ay lumilikha ng umiikot na magnetic field sa stator. Dahil sa relatibong paggalaw, nabubuo sa pamamagitan ng electromagnetic induction ang mga current sa squirrel-cage rotor. Ang interaksiyon ng mga current at ng magnetic field ay lumilikha ng torque. Kapag positibo ang slip, mas mabilis ang ikot ng field kaysa sa rotor.',
    taglish: 'Ang balanced three-phase supply ay lumilikha ng rotating magnetic field sa stator. Dahil sa relative motion, nagkakaroon ng induced currents sa squirrel-cage rotor. Ang interaction ng currents at magnetic field ay nagpo-produce ng torque. Positive ang slip kapag mas mabilis umikot ang field kaysa sa rotor.',
  },
  'asset:transformer:magnetic_core': {
    source: 'Guides alternating magnetic flux through the three phase limbs. Thin steel laminations reduce eddy-current losses.',
    fil: 'Ginagabayan ng magnetic core ang alternating magnetic flux sa tatlong limb ng transformer. Binabawasan ng maninipis na patong ng bakal, o steel laminations, ang eddy-current losses.',
    taglish: 'Gina-guide ng magnetic core ang alternating magnetic flux sa tatlong limbs ng transformer. Ang thin steel laminations ay nagpapababa ng eddy-current losses.',
  },
  'lab:transmission-loss:theory': {
    source: 'The fictional line has fixed sending power 1 pu. I = 1/V and resistive loss is 0.6I². Received power equals input power minus dissipation.',
    fil: 'Sa halimbawang linya, nakatakda ang sending power sa 1 pu. I = 1/V at ang resistive loss ay 0.6I². Ang received power ay katumbas ng input power na binawasan ng dissipation.',
    taglish: 'Sa fictional na line, fixed sa 1 pu ang sending power. I = 1/V at 0.6I² ang resistive loss. Received power ang input power minus the dissipation.',
  },
  'term:fusible-element': {
    source: 'The conducting part of a fuse designed to melt under specified overcurrent conditions, interrupting the path.',
    fil: 'Ang fusible element ay ang conducting na bahagi ng fuse na dinisenyong matunaw sa itinakdang kondisyon ng overcurrent, kaya napuputol ang daanan ng current.',
    taglish: 'Ang fusible element ang conducting part ng fuse. Designed itong matunaw sa specified overcurrent conditions para maputol ang current path.',
  },
  'term:period': {
    source: 'The time for one full cycle. For a periodic signal at nonzero frequency, period is the reciprocal of frequency.',
    fil: 'Ang period ay ang oras para sa isang buong cycle. Para sa isang periodic signal na may frequency na hindi zero, ang period ay ang reciprocal ng frequency.',
    taglish: 'Ang period ang time para sa isang full cycle. Para sa periodic signal na may nonzero frequency, ang period ay reciprocal ng frequency.',
  },
  'formula:wind-conversion': {
    source: 'P/Pᵣₑ𝒻 = (v/vᵣₑ𝒻)³ Doubling wind speed gives eight times the power in this model. A physical turbine’s control curve limits that relationship. Air density, rotor swept area and conversion efficiency are fixed. Reference power Pᵣₑ𝒻 corresponds to the reference wind speed vᵣₑ𝒻.',
    fil: 'P/Pᵣₑ𝒻 = (v/vᵣₑ𝒻)³. Sa modelong ito, ang pagdoble ng bilis ng hangin ay nagbibigay ng walong ulit na power. Nililimitahan ng control curve ng tunay na turbine ang ugnayang ito. Hindi nagbabago ang air density, rotor swept area, at conversion efficiency. Ang reference power na Pᵣₑ𝒻 ay tumutugma sa reference wind speed na vᵣₑ𝒻.',
    taglish: 'P/Pᵣₑ𝒻 = (v/vᵣₑ𝒻)³. Sa model na ito, kapag dinoble ang wind speed, walong beses ang power. May limit ang relationship dahil sa control curve ng actual turbine. Fixed ang air density, rotor swept area, at conversion efficiency. Ang reference power na Pᵣₑ𝒻 ay para sa reference wind speed na vᵣₑ𝒻.',
  },
  'lesson:wind-energy-systems:0': {
    source: 'Wind carries kinetic energy. Blades transfer some of it to the rotating shaft, and the conversion machinery turns part of that mechanical input into electricity. With fixed density, intercept area and efficiency, relative power follows the cube of wind speed in this academic comparison. Blade motion is an illustration and does not model a real speed controller.',
    fil: 'Ang hangin ay may kinetic energy. Inililipat ng mga blade ang ilan nito sa umiikot na shaft. Ginagawang kuryente ng conversion machinery ang bahagi ng mechanical input. Sa akademikong paghahambing na ito, kapag hindi nagbabago ang density, intercept area, at efficiency, ang relative power ay proporsiyonal sa bilis ng hangin na itinaas sa ikatlong power. Ilustrasyon ang galaw ng mga blade at hindi nito ginagaya ang isang tunay na speed controller.',
    taglish: 'May kinetic energy ang wind. Naipapasa ng blades ang bahagi nito sa rotating shaft, at ginagawang electricity ng conversion machinery ang bahagi ng mechanical input. Sa academic comparison na ito, kapag fixed ang density, intercept area, at efficiency, sumusunod ang relative power sa cube ng wind speed. Illustration ang blade motion at hindi ito model ng tunay na speed controller.',
  },
  'asset:solar-cell-operating-principles:junction': {
    source: 'The junction region has a built-in electric field that helps separate the generated electron–hole pairs.',
    fil: 'May built-in electric field ang junction region na tumutulong sa paghihiwalay ng mga nabuong electron–hole pair.',
    taglish: 'May built-in electric field ang junction region na tumutulong mag-separate ng generated electron–hole pairs.',
  },
}

export function translation(passage: Passage, language: TutorLanguage) {
  if (language === 'en' || !Object.hasOwn(localizedPassages, passage.id)) return undefined
  const copy = localizedPassages[passage.id]
  return copy.source === passage.text ? copy[language] : undefined
}
