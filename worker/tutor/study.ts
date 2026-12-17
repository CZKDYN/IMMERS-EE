import type { Sample, StudyResult, TutorAnswer, TutorContext, TutorRequest } from '../../src/tutor/contracts.ts'
import { within } from '../../src/tutor/studySchema.ts'
import { generatorCurves, generatorPoint } from '../../src/courses/generatorMath.ts'
import { singleField, dcTorque, synchronousTorque, phaseEmf, hydroOutput } from '../../src/courses/operatingPoints.ts'
import { meterSample, type MeterKind } from '../../src/courses/instrumentData.ts'
import { storageFraction } from '../../src/courses/energyStorageMath.ts'
import { scopeTrace } from '../../src/courses/scopeMath.ts'
import { inductionSpeeds } from '../../src/courses/learningMath.ts'
import { qualityTrace, inverterTrace } from '../../src/simulationBench/readings.ts'
import { labReadings } from '../../src/labs/labReadings.ts'
import { citations, corpusPassage, normalizeContext, sourceContext, type Passage } from './search.ts'
import { formulaCatalog, type FormulaId } from '../../src/education/formulaCatalog.ts'
import { slipDefinition } from './explanationEvidence.ts'
import { evaluateFormula } from './formulas.ts'

type Normal = NonNullable<ReturnType<typeof normalizeContext>>
type Row = StudyResult['rows'][number]
const fmt = (n: number) => String(Number(n.toFixed(3)))
const row = (label: string, value: number, unit: string): Row => ({ label, value: fmt(value) + ' ' + unit })
const rad = Math.PI / 180
const meters = ['voltmeter', 'ammeter', 'ohmmeter', 'digital-multimeter', 'wattmeter']

function measurements(c: Normal, sample: Sample): Row[] {
  const id = c.lesson.id
  const { state, cursorTime: t = 0, probe } = sample
  const [a, b, load] = state
  const rows: Row[] = c.metrics.map(({ label, value }) => ({ label, value }))
  const primary = c.readingKey && labReadings[c.readingKey]
  if (primary && !rows.some(r => r.label === primary.metric)) rows.push(row(primary.metric, primary.sample(state), primary.unit))
  if (c.labId === 'induction-motor-speed') rows.push(row('Synchronous speed', inductionSpeeds(a,b).synchronous, 'rpm'))
  if (id === 'single-phase-induction-motor') rows.push(row('Horizontal field', singleField(t+b*rad), 'pu'), row('Held rotor', 0, 'rpm'))
  if (id === 'dc-motor') rows.push(row('Ideal torque', dcTorque(b,a*rad+t), 'N·m'))
  if (id === 'synchronous-motor') rows.push(row('Normalized torque', synchronousTorque(a), 'pu'))
  if (id === 'electrical-generator') {
    const point = generatorPoint(a,b,t)
    const curves = generatorCurves(b, load !== 0)
    rows.push(row('Induced voltage', curves.voltage(point.degrees), 'V'), row('Delivered load power', curves.power(point.degrees), 'W'),
      row('Rotor angle', point.degrees, '°'), row('Flux linkage', point.linkage, 'Wb-turn'))
  }
  if (id === 'alternator') [0,120,240].forEach((offset,i) => rows.push(row('Phase '+'ABC'[i],phaseEmf(b,offset)((a*rad+b*t)/rad),'V')))
  if (id === 'battery-energy-storage-concepts') rows.push(row('Illustrated level', 100*storageFraction(a,t), '%'))
  if (id === 'hydroelectric-energy') rows.push(row('Relative electrical output', hydroOutput(a), 'pu'))
  if (id === 'solar-cell-operating-principles') rows.push(row('Relative output', a, 'pu'))
  if (id === 'oscilloscope' && probe !== undefined) rows.push(row('Probe time',probe,'time units'),row('Probe reading',scopeTrace(a,b,probe,Math.floor(t*24)/24),'pu'))
  if (meters.includes(id)) {
    const result = meterSample(id === 'digital-multimeter' ? 'multimeter' : id as MeterKind,a)
    rows.push({ label:'Synthetic reading', value:result.value.toFixed(2)+' '+result.unit })
  }
  return rows
}

function waveform(id: string, { state: [a,b], cursorTime = 0 }: Sample) {
  const wave = (axis: string, fn: (x: number) => number) => ({axis, trace: Array.from({length: 97},(_,i) => fn(i/96))})
  if (id === 'oscilloscope') return wave('Signal (pu) · 0–2 time units', x => scopeTrace(a,b,2*x,Math.floor(cursorTime*24)/24))
  if (id === 'introduction-to-power-quality') {
    const trace = qualityTrace(a,cursorTime)
    return wave('Measured (pu) · 0–3 cycles', x => trace.measured(3*x))
  }
  if (id === 'introduction-to-inverters') {
    const trace = inverterTrace(cursorTime)
    return wave('Voltage (pu) · 0–2 cycles', x => a === 0 ? trace.dc() : trace.ac(2*x))
  }
  return {}
}

const valid = (c: Normal, s: Sample) => !!s.state.length && s.state.length === c.schema.length &&
  c.schema.every((v,i) => within(v,s.state[i])) && (s.probe === undefined || c.lesson.id === 'oscilloscope')
const noData = (message: string): TutorAnswer => ({kind:'insufficient',message,resources:[],citations:[]})
const format = (n: number) => String(Number(n.toFixed(4)))
const stepHints = [
  'Identify the input you can vary and the quantity you will observe.',
  'Write your prediction before changing the control. Which quantity should stay fixed?',
  'Change one control and watch the reading. Use the same playback position when comparing traces.',
  'Record two distinct settings. Check that the other controls have stayed fixed.',
  'Compare the two measurements with units. If other inputs changed too, repeat the pair.',
  'Write your own conclusion. Name one assumption that limits it.',
  'Use your own observations during the assessment.',
  'Reflect on one observation that confirmed or challenged your prediction.',
]

export function studyAnswer(input: TutorRequest): TutorAnswer | undefined {
  const {context,study,before} = input
  if (input.calculation) return
  const question = input.question.trim()
    .replace(/^what happens if i (increase|decrease) /iu,'What if I $1 ')
    .replace(/^ano (?:ang )?mangyayari kapag tinaasan ko (?:ang|yung) /iu,'What if I increase ')
    .replace(/^bakit bumababa (?:ang|yung) current[?.!]*$/iu,'Why did the current decrease?')
    .replace(/^(?:can you )?compare my previous results[?.!]*$/iu,'Compare my readings')
    .replace(/^why is my waveform different[?.!]*$/iu,'Compare my readings')
  const needsReading = /^(?:what if i (?:increase|decrease)|compare my readings|why did the current decrease|what changed after|explain what i am currently seeing)/iu.test(question)
  if (needsReading && !context?.state?.length && !context?.explorer) return noData(input.language === 'en'
    ? 'Open the simulation and capture its settings first. For a comparison, save a reading before changing one input.'
    : 'Buksan muna ang simulation. I-save ang unang reading bago baguhin ang isang setting.')
  if (!context) return
  const current = normalizeContext(context)
  if (!current || (context.laboratory && !current.labId)) return study ? noData('Open a registered lesson or laboratory first.') : undefined
  const {lesson,labId} = current
  if (lesson.id === 'induction-motor' && slipDefinition.test(question)) return
  const step = context.laboratory?.step
  const source = (key: string) => corpusPassage(key)
  const theory = source('lab:'+labId+':theory') ?? source('lesson:'+lesson.id+':0')
  const formula = source('formula:'+lesson.formula)
  const objective = source('lab:'+labId+':objective') ?? source('lesson:'+lesson.id+':1')
  if (!theory) return
  function reply(message: string, list: Passage[], result?: StudyResult): TutorAnswer {
    return {kind:'reference', ...sourceContext(context,list), message, citations:citations(list), study:result}
  }
  if (/^(?:(?:can|could) you |please )?(?:highlight|isolate|focus on|reset (?:the )?camera|open (?:the )?(?:cutaway|exploded|assembled)|show (?:me )?(?:the )?(?:rotor|stator|commutator|energy flow|cutaway|exploded|assembled))\b/i.test(question)) {
    return reply('Use a matching control in Viewer actions to change the view. If the part is ambiguous, select it from the list.\n\n'+theory.text+' [1]',[theory])
  }
  // Component questions still use the component evidence path in experiment modes.
  if (context.component && /\b(component|its function|important|made (?:from|of)|copper|laminated|fails?|failure|interact|this part|what is it)\b/i.test(question)) return
  const trial = /^what if i (increase|decrease) (?:the )?([a-z -]+)[?.!]*$/i.exec(question.trim())
  const explorer = context.explorer
  const useExplorer = explorer && explorer.id === lesson.formula && formula &&
    (study === 'Solve' || !context.state?.length || /explorer/i.test(question))
  if (trial) {
    const fields = useExplorer ? formulaCatalog[explorer.id as FormulaId].variables : current.schema
    const initial = useExplorer ? explorer.values : current.values
    const name = trial[2].trim().toLowerCase()
    const matches = fields.filter(field => field.label.toLowerCase().split(' ').includes(name) ||
      field.label.toLowerCase().endsWith(' ' + name) || field.label.toLowerCase() === name)
    const field = matches[0]
    if (!initial || !name || matches.length !== 1 || ('choices' in field && field.choices))
      return noData('Select one adjustable numerical input in the activity or formula explorer.')
    const index = fields.findIndex(item => item === field)
    const state = initial.slice()
    state[index] = Number((state[index] + (trial[1].toLowerCase() === 'increase' ? 1 : -1) * field.step).toFixed(8))
    if (!within(field, state[index])) return noData('That change exceeds the supported range for ' + field.label + '.')
    // Compare one step using the same engine. The fixed prompt cannot trigger another trial.
    const simulated = studyAnswer({ ...input, question:'Compare the two settings.', study:useExplorer ? 'Solve' : 'Compare',
      context:useExplorer ? {...context, explorer:{id:explorer.id,values:state}} : {...context, state},
      before:{state:initial, cursorTime:context.cursorTime, probe:context.probe} })
    if (!simulated?.study) return noData('Choose a supported pair of settings.')
    return {...simulated, context:sourceContext(context,[]).context,
      message:(input.language === 'en' ? 'Hypothetical one-step change to ' : 'Halimbawa lang kung magiging ') + state[index] + ' ' + field.unit + ' (' + field.label + '). ' + (input.language === 'en' ? 'Your controls are unchanged.' : 'Hindi nagbago ang settings mo.') + '\n\n' + simulated.message}
  }
  if (/^what if i (increase|decrease)\b/i.test(question)) return noData('Try one supported input at a time using the experiment controls.')
  if (step !== undefined && (study === 'Guide Me' || /\b(?:objective|hint|laboratory step|lab task|observe next|conclusion|observations?)\b/i.test(question)) && objective) {
    const observed = step >= 2 && step <= 5 && current.reading ? current.reading + '. ' : ''
    return reply(observed + stepHints[step] + '\n\n' + objective.text + ' [2]\n\n' + theory.text + ' [1]',[theory,objective])
  }
  if (study === 'Guide Me' && objective) return reply(objective.text+' [1]\n\n'+stepHints[2]+'\n\n'+theory.text+' [2]',[objective,theory])
  const compare = needsReading || study === 'Compare' || study === 'Experiment' ||
    /\b(what changed|compare (?:the )?(?:two |these |my |current |previous )?(?:readings|states|samples|settings)|why (?:did|has) .{0,42}(?:decrease[ds]?|increase[ds]?|change[ds]?|drop|fall|rise)|what if i (?:increase|decrease)|explain (?:my|these|the current) (?:readings|results|outputs)|probe reading|playback state)\b/i.test(question)
  if (!compare && study !== 'Solve') return
  if (useExplorer) {
    const card = evaluateFormula(explorer.id, explorer.values)
    const previous = before && evaluateFormula(explorer.id,before.state)
    if (!card || (before && !previous)) return noData('Check the selected explorer values and units.')
    const rows = card.variables.map((v,i) => ({label:v.label, value:format(v.value)+' '+v.unit,
      before: previous && format(previous.variables[i].value)+' '+v.unit}))
    rows.push({label:card.output ?? card.title,value:format(card.result)+' '+card.unit,before:previous && format(previous.result)+' '+previous.unit})
    const changes = rows.slice(0,-1).filter(r => r.before && r.before !== r.value)
    const change = previous ? (changes.map(r=>r.label+' changed from '+r.before+' to '+r.value+'.').join(' ') || 'The two settings match.') : ''
    const lead = (card.output ?? card.title)+' = '+format(card.result)+' '+card.unit+'. '
    return {...reply(lead+change+' '+card.relationship+' [1]',[formula],{rows,change}),kind:'calculation',calculation:card}
  }
  if (!context.state?.length) return reply(theory.text+' [1]\n\nOpen the activity controls to capture a reading.',[theory])
  const now = {...context,state:context.state}
  if (!valid(current,now) || (before && !valid(current,before))) return noData('Use a complete set of supported activity settings for both observations.')
  const prior = before && normalizeContext({ ...context, ...before, cursorTime:before.cursorTime, probe:before.probe } as TutorContext)
  const old = prior && before ? measurements(prior,before) : []
  const rows = measurements(current,now).map(r=>({...r,before:old.find(v=>v.label===r.label)?.value}))
  for (const priorRow of old) {
    if (!rows.some(r=>r.label === priorRow.label)) rows.push({label:priorRow.label, before:priorRow.value, value:'—'})
  }
  const changes: string[] = []
  for (const control of current.schema) {
    const i = control.index
    if (lesson.id==='electrical-substations' && i>=2 && i!==now.state[1]+1 && i!==((before?.state[1] ?? 0)+1)) continue
    const display = (v: number) => control.choices?.[v] ?? (v+' '+control.unit).trim()
    const value=display(now.state[i])
    const was=before && display(before.state[i])
    if (was && value!==was) changes.push(control.label+' changed from '+was+' to '+value)
    rows.push({label:control.label,value,before:was})
  }
  if (before && now.cursorTime!==before.cursorTime) changes.push('Playback position changed')
  if (before && now.probe!==before.probe) changes.push('Probe position changed')
  const change = before ? (changes.join('. ') || 'The two settings match')+'.'+(changes.length>1?' Several inputs changed. Hold the others fixed to isolate one effect.':'')
    : 'This is one observation. Save it before changing one setting.'
  const sources = formula && !labId ? [formula,theory] : [theory]
  const askedCurrent = /^why did the current decrease/iu.test(question)
  const currents = rows.filter(r => /\bcurrent\b/iu.test(r.label) && r.value !== '—')
  if (askedCurrent && currents.length !== 1) return noData('Select a simulation with one unambiguous current reading and save a comparison point.')
  const first = askedCurrent ? currents[0] : rows.find(r=>r.value!=='—' && r.before && r.before!==r.value) ?? rows[0]
  const lead = first ? first.label+' = '+first.value+'. ' + (askedCurrent && first.before ?
    (input.language === 'en' ? 'Previous reading: ' : 'Dating reading: ') + first.before + '. ' : '') : ''
  const caution = 'Educational model · '+(context.playback ?? 'snapshot')+'. These are illustrative values from the simulation.'
  return reply(lead+change+'\n\n'+sources.map((p,i)=>p.text+' ['+(i+1)+']').join('\n\n')+'\n\n'+caution,
    sources,{rows,change,...waveform(lesson.id,now)})
}
