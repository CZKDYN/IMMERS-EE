import { lineBalance, measurementStats } from '../courses/learningMath.ts'
import { quantities } from '../courses/instrumentData.ts'
import type { Metric } from './labState.ts'

const fmt=(n:number)=>String(Number(n.toFixed(3)))

export const consumers = ['Homes', 'School', 'Workshops']

export const illustrativePower = [2,3,5]

export function readElectricalDistribution([branch]: number[]): Metric[] {
  return consumers.map((label, index) => ({
        label, value: illustrativePower[index] + ' of 10 units', share: 10 * illustrativePower[index],
        emphasis: branch === index,
      }))
}

export const examples = ['Reference sine', 'Voltage dip', 'Third harmonic', 'Interruption']

export const eventWindows = ['Entire trace', '0.75–1.75 cycles', 'Entire trace', '0.75–1.75 cycles']

export function qualityTrace(mode: number, time: number) {
  const reference = (x: number) => Math.sin(2*Math.PI*x)
  const measured = (x: number) => {
    if (mode === 2) return reference(x) + 0.27*Math.sin(6*Math.PI*x)
    if (x >= 0.75 && x <= 1.75) {
      if (mode === 1) return 0.45*reference(x)
      if (mode === 3) return 0
    }
    return reference(x)
  }
  const cursor = (time*0.75)%3
  return {reference,measured,cursor}
}

export function readIntroductionToPowerQuality([mode]: number[], time: number): Metric[] {
  const {reference,measured,cursor}=qualityTrace(mode,time)
  return [
      { label: 'Example', value: examples[mode], emphasis: true },
      { label: 'Comparison interval', value: eventWindows[mode] },
      { label: 'Measured at cursor', value: fmt(measured(cursor)) + ' pu' },
      { label: 'Reference at cursor', value: fmt(reference(cursor)) + ' pu' },
    ]
}

export function readFundamentalsOfElectricalProtection([caseIndex]: number[]): Metric[] {
  return [
      { label: 'Branches supplied before response', value: '2 of 2' },
      { label: 'Branches supplied after response', value: caseIndex === 2 ? '0 of 2' : '1 of 2', emphasis: true },
      { label: 'Interrupted path', value: ['First branch', 'Second branch', 'Shared supply'][caseIndex] },
    ]
}

export function readGroundingAndBondingConcepts([view]: number[]): Metric[] {
  return [
      { label: 'Concept', value: view === 0 ? 'Bonding' : 'Grounding', emphasis: true },
      { label: 'Compared regions', value: view === 0 ? 'Two conductive cases' : 'System and earth' },
      { label: 'Outcome shown', value: view === 0 ? 'Shared potential in the ideal model' : 'An electrical reference to earth' },
    ]
}

export const flowCases = [
  ['Normal', 'The intended path carries its ordinary conceptual demand.'],
  ['Overload', 'The intended path still carries the load, but the illustration shows increased demand along it.'],
  ['Fault', 'The illustration highlights an unintended path. It assigns no magnitude to the fault current.'],
]

export function readOvercurrentAndFaultConcepts([scenario]: number[]): Metric[] {
  const [name]=flowCases[scenario]
  return [
      { label: 'Condition', value: name },
      { label: 'Highlighted route', value: scenario === 2 ? 'Unintended path' : 'Intended path', emphasis: true },
      { label: 'Pattern', value: ['Reference demand', 'Higher demand along the load path', 'Current flows along an unintended route'][scenario] },
    ]
}

export function readProtectionCoordinationFundamentals([mode]: number[]): Metric[] {
  const selective=mode===0
  return [
      { label: 'Branches supplied', value: selective ? '1 of 2' : '0 of 2', emphasis: true },
      { label: 'Affected branch', value: 'Interrupted' },
      { label: 'Unaffected branch', value: selective ? 'Supplied' : 'Interrupted' },
    ]
}

export const geothermalStages = [
  { label: 'Heat source', energy: 'Thermal energy stored in Earth',
    note: 'Rock and underground fluids contain thermal energy.', from: [105, 149], to: [149, 111] },
  { label: 'Heat transfer', energy: 'Thermal energy in transit',
    note: 'A transfer process moves heat toward a point of use.', from: [149, 111], to: [326, 111] },
  { label: 'Useful output', energy: 'Useful heat or input to a heat engine',
    note: 'Useful heat can be delivered directly. Electricity generation needs a separate mechanical conversion stage.',
    from: [326, 111], to: [414, 91] },
] as const

export function readGeothermalEnergy([stage]: number[]): Metric[] {
  const selected=geothermalStages[stage]
  return [
      { label: 'Selected stage', value: selected.label, emphasis: true },
      { label: 'Energy at this stage', value: selected.energy },
    ]
}

export const conversionExamples=[
  {name:'Solar PV',steps:['Sunlight','Semiconductor','Electric output'], fraction:0.3},
  {name:'Wind',steps:['Moving air','Rotor motion','Electric output'], fraction:0.5},
  {name:'Geothermal heat',steps:['Underground heat','Heat transfer','Useful heat'], fraction:0.6},
] as const

export function inverterTrace(time: number) {
  const dc=()=>0.7
  const ac=(t:number)=>0.8*Math.sin(t*2*Math.PI)
  const dot=(time*0.6)%2
  return {dc,ac,dot}
}

export function readRenewableEnergyConversion([source,input]: number[]): Metric[] {
  const scenario=conversionExamples[source]
  const converted=input*scenario.fraction
  const remainder=input-converted
  return [
      { label: 'Input energy', value: input+' units' },
      { label: scenario.steps[2], value: fmt(converted)+' units', emphasis: true, share: scenario.fraction*100 },
      { label: 'Other forms', value: fmt(remainder)+' units', share: (1-scenario.fraction)*100 },
      { label: 'Output fraction', value: fmt(scenario.fraction*100)+'%' },
    ]
}

export function readIntroductionToInverters([mode]: number[], time: number): Metric[] {
  const {dot,ac}=inverterTrace(time)
  return [
      { label: 'DC input', value: '+0.7 pu' },
      { label: 'Displayed trace', value: mode===0?'Steady DC':'Ideal AC', emphasis: true },
      { label: 'Voltage at cursor', value: (mode===0?'+0.7':fmt(ac(dot)))+' pu' },
      { label: 'Trace range', value: mode===0?'Constant':'−0.8 to +0.8 pu' },
    ]
}

export function readElectricalMeasurementFundamentals([quantity,sample]: number[]): Metric[] {
  const info=quantities[quantity]
  const scale=Math.max(...info.values)
  const unit=(v:number)=>v+' '+info.unit
  return [
    { label: 'Quantity', value: info.name },
    { label: 'Selected sample', value: 'Sample '+(sample+1), emphasis: true },
    { label: 'Reading', value: unit(info.values[sample]), emphasis: true },
    { label: 'Sample range', value: Math.min(...info.values)+' to '+unit(scale) },
  ]
}

export function readMeasurementAccuracyAndUncertainty([noise,count,bias]: number[]): Metric[] {
  const {mean,deviation:sd,standardError:se,error}=measurementStats(noise,count,bias)
  const asUnits=(v:number)=>fmt(v)+' units'
  const interval=fmt(mean-se)+' to '+asUnits(mean+se)
  return [
    { label: 'Reference', value: '10 units' },
    { label: 'Sample count', value: String(count) },
    { label: 'Sample mean', value: asUnits(mean), emphasis: true },
    { label: 'Mean minus reference', value: (error>0?'+':'')+asUnits(error), emphasis: true },
    { label: 'Sample spread s', value: asUnits(sd) },
    { label: 'Illustrative s/√n', value: asUnits(se) },
    { label: 'Mean ± one standard error', value: interval },
  ]
}

export const stageReadouts = [
  ['Energy in a source', 'Conversion to electrical energy', 'Electrical energy'],
  ['Electrical energy from generation', 'Bulk transfer across regions', 'Supply at substations'],
  ['Supply at substations', 'Sharing supply among local branches', 'Local supply to consumers'],
  ['Local electrical supply', 'Conversion by a load', 'Useful work, light or heat'],
]

export const sources = [
  { name: 'Wind', input: 'Air motion', intermediate: 'Shaft motion', control: 'Generator', output: 'Electricity', units: 60 },
  { name: 'Hydro', input: 'Water motion', intermediate: 'Shaft motion', control: 'Generator', output: 'Electricity', units: 75 },
  { name: 'Solar PV', input: 'Light', intermediate: 'Charge separation', control: 'Cell output', output: 'Electricity', units: 25 },
  { name: 'Thermal', input: 'Heat', intermediate: 'Shaft motion', control: 'Generator', output: 'Electricity', units: 35 },
]

export function readIntroductionToPowerSystems([selected]: number[]): Metric[] {
  const [input,role,output]=stageReadouts[selected]
  return [
      { label: 'Input', value: input }, { label: 'Role', value: role, emphasis: true }, { label: 'Output', value: output },
    ]
}

export function readPowerGeneration([selected]: number[]): Metric[] {
  const source=sources[selected]
  return [
        { label: 'Input energy', value: '100 fictional units' },
        { label: 'Electrical output', value: source.units + ' units', share: source.units, emphasis: true },
        { label: 'Other energy forms', value: 100 - source.units + ' units', share: 100 - source.units },
      ]
}

export function readElectricalTransmission([voltage]: number[]): Metric[] {
  const {current,loss,delivered}=lineBalance(voltage)
  return [
        { label: 'Line current', value: fmt(current) + ' pu' },
        { label: 'Resistive loss', value: fmt(loss) + ' pu', share: 100 * loss },
        { label: 'Received power', value: fmt(delivered) + ' pu', share: 100 * delivered, emphasis: true },
      ]
}

export const benchReadings: Record<string,(values: number[],time: number)=>Metric[]> = {
  'electrical-distribution': readElectricalDistribution,
  'introduction-to-power-quality': readIntroductionToPowerQuality,
  'fundamentals-of-electrical-protection': readFundamentalsOfElectricalProtection,
  'grounding-and-bonding-concepts': readGroundingAndBondingConcepts,
  'overcurrent-and-fault-concepts': readOvercurrentAndFaultConcepts,
  'protection-coordination-fundamentals': readProtectionCoordinationFundamentals,
  'geothermal-energy': readGeothermalEnergy,
  'renewable-energy-conversion': readRenewableEnergyConversion,
  'introduction-to-inverters': readIntroductionToInverters,
  'electrical-measurement-fundamentals': readElectricalMeasurementFundamentals,
  'measurement-accuracy-and-uncertainty': readMeasurementAccuracyAndUncertainty,
  'introduction-to-power-systems': readIntroductionToPowerSystems,
  'power-generation': readPowerGeneration,
  'electrical-transmission': readElectricalTransmission,
}
