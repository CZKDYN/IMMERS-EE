import { slider, select, type Course } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block20')
const RenewableConversion = lazyActivity(loadLab, 'RenewableConversion')
const Inverter = lazyActivity(loadLab, 'Inverter')

export const block20: Course[] = [
  {
    id: "renewable-energy-conversion", title: "Renewable energy conversion", category: 'renewables',
    objectives: ["Compare three paths for renewable energy conversion.","Account for both the named output and the remainder."],
    concept: "Solar photovoltaics use a semiconductor, wind generation uses rotor motion, and a geothermal heat-use example transfers heat without converting it to electricity. The converter in each scenario changes the form or location of part of the input energy. Fictional fractions make the arithmetic visible and add no equipment performance claims.",
    application: "With 10 fictional units and the wind scenario’s fraction 0.5, 5 units reach the named electrical output and 5 are accounted for in other forms.",
    example: "A Sankey-style energy budget begins by identifying input, conversion process and the output the model is tracking.",
    investigation: "Predict which scenario has a useful heat output. Change source and then input, watch the conversion path, and explain how the same input can be split differently in the fictional examples.",
    reference: { title: "U.S. EIA · Renewable energy explained", url: "https://www.eia.gov/energyexplained/renewable-sources/" },
    activity: { id: "renewable-energy-conversion-lab", mode: 'VIS', controls: [select('Source scenario',['Solar PV','Wind','Geothermal heat']), slider('Fictional input energy','units',5,20,10)], View: RenewableConversion, timed: true },
    questions: questions([
      ["Which scenario directly tracks a useful heat output?","Geothermal heat","Solar PV","Wind electricity","The geothermal comparison ends with a useful heat block."],
      ["How much reaches the named output for input 10 and fraction 0.5?","5 units","10 units","20 units","Multiply 10 by 0.5."],
      ["What is the remaining share in that case?","5 units","0 units","15 units","The remainder is 10 minus 5 units."],
      ["What intermediate stage appears in wind conversion?","Rotor motion","Direct semiconductor conversion","An earth reference","The rotor converts moving air into shaft motion before generation."],
      ["What are the given fractions for?","An academic energy balance","Actual efficiencies for selecting equipment","A required operating target","The fractions illustrate the accounting in deliberately fictional scenarios."],
    ]),
  },
  {
    id: "introduction-to-inverters", title: "Introduction to inverters", category: 'renewables',
    objectives: ["Recognize a steady DC waveform and an alternating AC representation.","Identify the inverter’s high-level conversion role."],
    concept: "An inverter converts DC electrical input into AC electrical output. The activity represents input as a constant positive value and output as a mathematical sine wave. The traces are relative voltages and do not specify a conversion topology, an efficiency or a physical device.",
    application: "At one-quarter of the modeled AC cycle, sin(2πt) = 1 and the relative output is +0.8 pu. At three quarters it is −0.8 pu. The reference remains at +0.7 pu.",
    example: "A waveform comparison helps explain the purpose of inverter blocks in models of solar and storage systems.",
    investigation: "Predict which trace will cross zero. Play the steady view and then the comparison. Observe the marker and the sign of each trace, then describe what the conversion changes.",
    reference: { title: "U.S. Department of Energy · Solar integration and inverters", url: "https://www.energy.gov/eere/solar/solar-integration-inverters-and-grid-services-basics" },
    activity: { id: "introduction-to-inverters-lab", mode: 'VIS', controls: [select('Waveform view',['Steady DC input','Ideal AC comparison'])], View: Inverter, timed: true },
    questions: questions([
      ["What conversion does the lesson show?","DC to AC","AC to DC only","Mechanical to thermal","The modeled inverter accepts DC and represents an AC output."],
      ["Which line remains positive and constant?","The DC reference","The sinusoidal AC output","Both lines","The reference is fixed at +0.7 pu."],
      ["What is the sine output at three quarters of a cycle?","−0.8 pu","+0.8 pu","+0.7 pu","The sine argument is 3π/2, for a sine of −1."],
      ["What does alternating mean for this trace?","It takes both positive and negative values","It is held at one positive value","It never crosses zero","The sine changes sign every half cycle."],
      ["What does the plot describe?","An idealized input/output waveform comparison","A circuit design","A device setting","The graph gives an abstract signal comparison only."],
    ]),
  },
]
