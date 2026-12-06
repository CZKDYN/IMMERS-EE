import { slider, select, type Course } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block19')
const Hydro = lazyActivity(loadLab, 'Hydro')
const Geothermal = lazyActivity(loadLab, 'Geothermal')
const Storage = lazyActivity(loadLab, 'Storage')

export const block19: Course[] = [
  {
    id: "hydroelectric-energy", title: "Hydroelectric energy", category: 'renewables',
    objectives: ["Trace energy from water motion to rotation and electrical output.","Distinguish flow from relative output in a fixed-head comparison."],
    concept: "Moving water transfers energy to a turbine runner. The rotating shaft transfers mechanical energy to a generator, which produces electrical output. In the conceptual model the available drop and conversion factor remain fixed. Water marker and wheel speeds are illustrative; relative electrical output equals 0.7 times normalized flow.",
    application: "At 0.5 pu modeled flow, output is 0.7 × 0.5 = 0.35 pu. Zero flow gives zero modeled output.",
    example: "A three-stage model helps distinguish a turbine, which produces shaft motion, from the generator, which produces electrical energy.",
    investigation: "Predict where rotation begins in the chain. Select Water, Runner and Generator, then vary flow during playback. Explain why modeled output changes while the order of conversion stays the same.",
    reference: { title: "U.S. Department of Energy · How hydropower works", url: "https://www.energy.gov/eere/water/how-hydropower-works" },
    activity: { id: "hydroelectric-energy-lab", mode: '3D', controls: [slider('Relative water flow','pu',0,1,0.5,0.1)], View: Hydro, timed: true },
    questions: questions([
      ["Which part first receives energy from moving water?","Runner","Generator output","The legend","Water acts on the runner to turn the shaft."],
      ["What reaches the generator through the shaft?","Mechanical energy","Water itself","Light","The shaft transfers torque and rotation mechanically."],
      ["What does 0.5 pu flow give in the model?","0.35 pu output","0.7 pu output","1.2 pu output","Multiply the modeled flow by the fixed factor 0.7."],
      ["What happens at zero flow in this example?","The model yields zero output","The runner receives maximum energy","Output stays at half value","With the stated fixed conditions, flow supplies the available input power."],
      ["Which property is fixed for the comparison?","Effective water-head reference","Flow","Output","The model varies flow while holding the drop and other assumptions fixed."],
    ]),
  },
  {
    id: "geothermal-energy", title: "Geothermal energy", category: 'renewables',
    objectives: ["Identify the underground thermal source.","Distinguish direct heat use from an electricity-producing path."],
    concept: "Geothermal systems draw on heat stored within Earth. Transferred heat can be used directly or can supply a conversion process that generates electricity. In the latter path a generator still needs mechanical input from a heat-engine process. This lesson presents an abstract energy path.",
    application: "In a fictional energy balance with 10 input heat units and 4 useful output units, the remaining 6 units must be accounted for in other flows or changes in stored energy.",
    example: "Heat-flow diagrams separate the source, the transfer path and the final use of thermal energy.",
    investigation: "Predict where heat first enters the sequence. Choose each focus stage and play the marker. Trace the path and explain where a direct use can differ from electricity production.",
    reference: { title: "U.S. Department of Energy · Geothermal basics", url: "https://www.energy.gov/eere/geothermal/geothermal-basics" },
    activity: { id: "geothermal-energy-lab", mode: 'VIS', controls: [select('Focus',['Heat source','Heat transfer','Useful output'])], View: Geothermal, timed: true },
    questions: questions([
      ["Where does geothermal energy originate?","Heat within Earth","Sunlight on a photovoltaic cell","Wind across a rotor","The original energy is thermal energy from underground."],
      ["Can geothermal heat be used directly?","Yes","Only after generation","Only as stored electricity","Direct use can deliver heat without first converting it to electricity."],
      ["What does the middle block represent?","Energy transfer","Creation of energy","A permanent loss of all heat","The transfer path connects the source with the use."],
      ["If 10 units enter and 4 reach the stated use, how many remain to account for?","6","14","4","The energy balance requires accounting for the remaining six units."],
      ["Which process is needed in a shaft-driven electric path?","Conversion to mechanical motion before generation","A photovoltaic step","No conversion at all","A heat-engine process supplies the shaft motion needed by the generator."],
    ]),
  },
  {
    id: "battery-energy-storage-concepts", title: "Battery energy storage concepts", category: 'renewables',
    objectives: ["Distinguish stored energy from the rate at which it changes.","Read a normalized energy balance in a conceptual cell model."],
    concept: "A battery stores energy chemically and can later transfer part of that energy as electrical output. The layer model gives spatial context, while the fill represents a separate normalized accounting value. A positive net balance raises that value and a negative net balance lowers it. This fictional replay has no physical charging or device controls.",
    application: "If the model begins at 50 of 100 reference units and loses a net 12 units during a fictional interval, it ends with 38 of 100 units.",
    example: "Energy accounting explains the difference between how much energy is available and how rapidly it is being transferred.",
    investigation: "Predict which balance will raise the indicator. Select the layers, then compare the three animated balance cases. Explain why an energy level and its rate of change answer different questions.",
    reference: { title: "U.S. EIA · Energy storage for electricity generation", url: "https://www.eia.gov/energyexplained/electricity/energy-storage-for-electricity-generation.php" },
    activity: { id: "battery-energy-storage-concepts-lab", mode: '3D', controls: [select('Fictional energy balance',['Balanced interval','Net inward energy','Net outward energy'])], View: Storage, timed: true },
    questions: questions([
      ["What form stores energy inside a battery?","Chemical","Continuous shaft rotation","Only light","Chemical changes are involved in storing and releasing energy."],
      ["Which quantity measures change per unit time?","Power","Stored energy alone","The indicator color","Power is an energy transfer rate."],
      ["What happens to stored energy at zero net balance?","It stays constant","It doubles","It must decrease","Equal net accounting leaves the level unchanged."],
      ["What remains after losing 12 units from 50?","38 units","62 units","12 units","Subtract the net loss from the starting amount."],
      ["Does the fill represent a liquid moving in a real cell?","No, it is a normalized gauge","Yes, it is a literal liquid surface","Yes, its color identifies a chemical","The fill is an accounting visualization, separate from the conceptual layer geometry."],
    ]),
  },
]
