import type { Course } from './types'
import { slider, select } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block09')
const PowerSystem = lazyActivity(loadLab, 'PowerSystem')
const Generation = lazyActivity(loadLab, 'Generation')
const Transmission = lazyActivity(loadLab, 'Transmission')

export const block09: Course[] = [
  {
    id: "introduction-to-power-systems", title: "Introduction to electrical power systems", category: 'power',
    objectives: ["Identify four broad stages of electricity supply.","Distinguish the rate of transfer from the amount of energy transferred."],
    concept: "A power system connects generators and consumers through networks. Generation converts energy into electrical form. Transmission carries bulk energy between areas, distribution shares the supply locally, and consumers convert electrical energy to other forms. Real networks have multiple paths, storage and losses. The diagram traces one simplified path.",
    application: "A stage diagram helps students locate whether they are describing energy conversion, regional transport, local delivery or end use.",
    example: "In a fictional interval, 100 energy units enter the electrical network and 8 are dissipated. If stored energy does not change, 92 units reach the consumers. At constant power, energy equals power multiplied by elapsed time.",
    investigation: "Predict which stage carries bulk energy between regions. Select each stage and play the path animation. Follow the dot and use the stage description to explain the order of conversion, transport and local delivery.",
    reference: {title: "U.S. EIA · Electricity delivery to consumers", url: "https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php"},
    activity: { id: "introduction-to-power-systems-lab", mode: 'VIS', controls: [select('Stage',['Generation','Transmission','Distribution','Consumption'])], View: PowerSystem, timed: true },
    questions: questions([
      ["Which stage creates the electrical output from another form of energy?","Generation","Transmission","Distribution","The generator or converter changes energy into electrical form."],
      ["Which stage transports bulk electrical energy between areas?","Transmission","Consumption","Local distribution","Transmission carries the aggregate supply over a wide area."],
      ["If 100 units enter and 8 dissipate with no change in storage, how many are delivered?","92","100","108","Subtract the dissipated energy from the total entering the system."],
      ["What is power?","Rate of energy transfer","Total energy stored","Number of consumers","Power measures energy per unit time."],
      ["Which stage turns electrical energy into light in a lamp?","Consumption","Transmission","Generation","The lamp is an end load that changes electrical energy into light and heat."],
    ]),
  },
  {
    id: "power-generation", title: "Power generation", category: 'power',
    objectives: ["Compare turbine-driven generation with photovoltaic conversion.","Account for electrical output and energy in other forms."],
    concept: "Wind and moving water can turn a shaft connected to a generator. A thermal source can supply heat that ultimately produces shaft motion in a heat engine. A photovoltaic cell instead uses light to create mobile charge carriers and drive electrical current. Energy is conserved across all the stages, including output energy and energy retained in other forms.",
    application: "Energy conversion diagrams identify where a generation model needs a mechanical stage and where the conversion takes place in a material.",
    example: "In a fictional conversion with 100 input units and 60 electrical output units, the fraction converted to electricity is 60/100 = 0.6. The remaining 40 units are accounted for in other forms.",
    investigation: "Predict which source will display a direct conversion without a rotating shaft. Play the energy path, choose Solar PV and compare with wind. Observe the labels and the bar, then explain what the remainder represents.",
    reference: {title: "U.S. EIA · How electricity is generated", url: "https://www.eia.gov/energyexplained/electricity/how-electricity-is-generated.php"},
    activity: { id: "power-generation-lab", mode: 'VIS', controls: [select('Energy source',['Wind','Hydro','Solar PV','Thermal'])], View: Generation, timed: true },
    questions: questions([
      ["What intermediate form do wind and hydro share in this activity?","Shaft rotation","Photovoltaic charge separation","Stored chemical energy","Both flows can turn a shaft to drive a generator."],
      ["Which source uses light to make electrical output in a cell?","Solar PV","Wind","Hydro","A solar cell uses light to generate mobile charge carriers and drive current."],
      ["A fictional model converts 25 of 100 units to electricity. What is the electrical fraction?","0.25","0.75","4","The fraction is useful output divided by the input, or 25/100."],
      ["Where does the remainder of the input energy go?","Into other forms such as heat or remaining motion","It disappears","It becomes additional electrical output","Energy accounting includes both the electrical output and energy in other forms."],
      ["What does a turbine-driven generator take as input at its shaft?","Mechanical work","A stream of light","An electrical output","The shaft delivers mechanical torque through motion to the generator."],
    ]),
  },
  {
    id: "electrical-transmission", title: "Electrical transmission", category: 'power',
    objectives: ["Explain how current affects resistive loss.","Read an input, dissipation and delivery balance in normalized units."],
    concept: "A line with resistance dissipates power proportional to the square of its current. The ideal single-path model fixes sending power at 1 per unit and line resistance at 0.6 per unit. It treats voltage and current as aligned and neglects other network effects. Per unit, abbreviated pu, expresses each quantity relative to a chosen reference.",
    application: "Normalized power diagrams help explain the relationship between voltage, current and line dissipation independently of any real line or equipment choice.",
    example: "At 2 pu sending voltage, current is 1/2 = 0.5 pu. Line loss is 0.6 × (0.5)² = 0.15 pu and delivered power is 1 − 0.15 = 0.85 pu.",
    investigation: "Predict how much the loss changes when the sending voltage doubles. Adjust the normalized slider and play the path animation. Compare the delivered and dissipated portions. Explain how the current and the square-law loss changed.",
    reference: {title: "U.S. EIA · Electricity delivery to consumers", url: "https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php"},
    activity: { id: "electrical-transmission-lab", mode: 'VIS', controls: [slider('Normalized sending voltage','pu',1,4,2,0.5)], View: Transmission, timed: true },
    questions: questions([
      ["What changes when the sending voltage doubles at fixed sending power?","The current halves","The current doubles","The current stays fixed","In the ideal model I = P/V, so doubling V makes I half as large."],
      ["If current halves at fixed line resistance, what happens to resistive loss?","It falls to one quarter","It falls to one half","It doubles","Loss is proportional to I², and (1/2)² is 1/4."],
      ["What does the amber section of the diagram represent?","Power dissipated as heat","Useful power delivered","Previously stored energy","Resistive dissipation converts part of the electrical input to thermal energy."],
      ["If dissipation is 0.15 pu at input of 1 pu, how much is delivered?","0.85 pu","0.15 pu","1.15 pu","Delivery equals the input minus the dissipation in this model."],
      ["What does pu indicate here?","A value scaled to a selected reference","A voltage setting for equipment","Energy in joules","Per-unit values are ratios to reference quantities in the academic model."],
    ]),
  },
]
