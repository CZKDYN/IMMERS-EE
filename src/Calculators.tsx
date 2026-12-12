import { useState, type FormEvent } from 'react'
import {
  ArrowDownUp,
  ArrowRight,
  BookOpen,
  Calculator,
  CircuitBoard,
  Clock3,
  Component,
  Gauge,
  Percent,
  RotateCcw,
  Waves,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { ResultVisual } from './tutor/StudyTools'
import { academicCalculators } from './academicCalculators'
import { idealSecondaryVoltage } from './courses/learningMath'
import './calculators.css'

export type Field = {
  label: string
  unit: string
  example: string
  positive?: boolean
  max?: number
}

type Calculation = {
  label: string
  value: number
  unit: string
  steps: string[]
}

export type Method = {
  label: string
  formula: string
  fields: Field[]
  validate?: (values: number[]) => string
  calculate: (values: number[]) => Calculation
}

export type CalculatorTool = {
  name: string
  description: string
  icon: LucideIcon
  methodLabel?: string
  methods: Method[]
}

const numberFormat = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 9 })

function format(value: number) {
  const magnitude = Math.abs(value)
  if ((magnitude > 0 && magnitude < 0.00001) || magnitude >= 1_000_000_000) {
    return value.toExponential(5)
  }
  return numberFormat.format(value)
}

const voltage = { label: 'Voltage', unit: 'V', example: '12' }
const current = { label: 'Current', unit: 'A', example: '2' }
const resistance = { label: 'Resistance', unit: 'Ω', example: '6', positive: true }

const ohmsLaw: CalculatorTool = {
  name: 'Ohm’s Law',
  description: 'Find the voltage, current, or resistance of a resistive circuit.',
  icon: Zap,
  methodLabel: 'Solve for',
  methods: [
    {
      label: 'Current (I)',
      formula: 'I = V ÷ R',
      fields: [voltage, resistance],
      calculate: ([volts, ohms]) => {
        const value = volts / ohms
        return {
          label: 'Current', value, unit: 'A',
          steps: [
            'Rearrange Ohm’s law, V = I × R, to isolate current: I = V ÷ R.',
            `Substitute voltage and resistance: I = ${format(volts)} V ÷ ${format(ohms)} Ω.`,
            `Divide to get I = ${format(value)} A.`,
          ],
        }
      },
    },
    {
      label: 'Voltage (V)',
      formula: 'V = I × R',
      fields: [current, resistance],
      calculate: ([amps, ohms]) => {
        const value = amps * ohms
        return {
          label: 'Voltage', value, unit: 'V',
          steps: [
            'Use Ohm’s law for a resistor: V = I × R.',
            `Substitute current and resistance: V = ${format(amps)} A × ${format(ohms)} Ω.`,
            `Multiply to get V = ${format(value)} V.`,
          ],
        }
      },
    },
    {
      label: 'Resistance (R)',
      formula: 'R = V ÷ I',
      fields: [voltage, { ...current, positive: true }],
      calculate: ([volts, amps]) => {
        const value = volts / amps
        return {
          label: 'Resistance', value, unit: 'Ω',
          steps: [
            'Rearrange Ohm’s law, V = I × R, to isolate resistance: R = V ÷ I.',
            `Substitute voltage and current: R = ${format(volts)} V ÷ ${format(amps)} A.`,
            `Divide to get R = ${format(value)} Ω.`,
          ],
        }
      },
    },
  ],
}

const resistorFields = [
  { ...resistance, label: 'Resistance R₁', example: '100' },
  { ...resistance, label: 'Resistance R₂', example: '200' },
]

const tools: CalculatorTool[] = [
  ohmsLaw,
  {
    name: 'Electrical Power',
    description: 'Calculate DC power from voltage and current.',
    icon: Gauge,
    methods: [{
      label: 'DC power',
      formula: 'P = V × I',
      fields: [voltage, current],
      calculate: ([volts, amps]) => {
        const value = volts * amps
        return {
          label: 'Electrical power', value, unit: 'W',
          steps: [
            'For steady DC, electrical power is the product of voltage and current.',
            `Substitute the inputs: P = ${format(volts)} V × ${format(amps)} A.`,
            `Multiply to get P = ${format(value)} W.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Electrical Energy',
    description: 'Calculate energy use from constant power and operating time.',
    icon: Clock3,
    methods: [{
      label: 'Energy consumption',
      formula: 'E = (P ÷ 1,000) × t',
      fields: [
        { label: 'Power', unit: 'W', example: '150' },
        { label: 'Operating time', unit: 'h', example: '8' },
      ],
      calculate: ([watts, hours]) => {
        const kilowatts = watts / 1000
        const value = kilowatts * hours
        return {
          label: 'Energy consumed', value, unit: 'kWh',
          steps: [
            `Convert watts to kilowatts: ${format(watts)} W ÷ 1,000 = ${format(kilowatts)} kW.`,
            `Multiply by the operating time: E = ${format(kilowatts)} kW × ${format(hours)} h.`,
            `The energy consumed is ${format(value)} kWh.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Series Resistance',
    description: 'Add the resistances of two resistors connected in series.',
    icon: CircuitBoard,
    methods: [{
      label: 'Series',
      formula: 'Rₑq = R₁ + R₂',
      fields: resistorFields,
      calculate: ([first, second]) => {
        const value = first + second
        return {
          label: 'Equivalent resistance', value, unit: 'Ω',
          steps: [
            'The same current flows through both resistors in series, so their resistances add.',
            `Substitute both values: Rₑq = ${format(first)} Ω + ${format(second)} Ω.`,
            `Add to get Rₑq = ${format(value)} Ω.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Parallel Resistance',
    description: 'Find the equivalent resistance of two parallel branches.',
    icon: Workflow,
    methods: [{
      label: 'Parallel',
      formula: 'Rₑq = (1 ÷ R₁ + 1 ÷ R₂)⁻¹',
      fields: resistorFields,
      calculate: ([first, second]) => {
        const conductance = 1 / first + 1 / second
        const value = 1 / conductance
        return {
          label: 'Equivalent resistance', value, unit: 'Ω',
          steps: [
            'The resistors share the same voltage in parallel, so their conductances add.',
            `Add the reciprocals: 1 ÷ ${format(first)} Ω + 1 ÷ ${format(second)} Ω = ${format(conductance)} S.`,
            `Invert the total conductance to get Rₑq = ${format(value)} Ω.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Capacitance',
    description: 'Find the capacitance of a charged ideal capacitor.',
    icon: Component,
    methods: [{
      label: 'Capacitance',
      formula: 'C = Q ÷ V',
      fields: [
        { label: 'Charge magnitude', unit: 'μC', example: '60' },
        { ...voltage, label: 'Voltage magnitude', positive: true },
      ],
      calculate: ([charge, volts]) => {
        const value = charge / volts
        return {
          label: 'Capacitance', value, unit: 'μF',
          steps: [
            'Rearrange Q = C × V to isolate capacitance: C = Q ÷ V.',
            `Substitute the charge and voltage magnitudes: C = ${format(charge)} μC ÷ ${format(volts)} V.`,
            `Divide to get C = ${format(value)} μF, since one microcoulomb per volt equals one microfarad.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Inductance',
    description: 'Relate the voltage across an ideal inductor to its rate of current change.',
    icon: Waves,
    methods: [{
      label: 'Inductance',
      formula: 'L = |v| ÷ |di/dt|',
      fields: [
        { ...voltage, label: 'Voltage magnitude', example: '6' },
        { label: 'Rate of current change (magnitude)', unit: 'A/s', example: '2000', positive: true },
      ],
      calculate: ([volts, rate]) => {
        const henrys = volts / rate
        const value = henrys * 1000
        return {
          label: 'Inductance', value, unit: 'mH',
          steps: [
            'For an ideal inductor, v = L × di/dt. Divide the voltage magnitude by the magnitude of the current change rate.',
            `Substitute the inputs: L = ${format(volts)} V ÷ ${format(rate)} A/s = ${format(henrys)} H.`,
            `Multiply by 1,000 to get ${format(value)} mH.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Three-Phase Power',
    description: 'Find real power in a balanced three-phase load using RMS line values.',
    icon: Workflow,
    methods: [{
      label: 'Real power',
      formula: 'P = √3 × Vₗ × Iₗ × PF',
      fields: [
        { label: 'Line-to-line voltage', unit: 'V', example: '400' },
        { label: 'Line current', unit: 'A', example: '10' },
        { label: 'Power factor', unit: '', example: '0.85', max: 1 },
      ],
      calculate: ([volts, amps, factor]) => {
        const apparent = Math.sqrt(3) * volts * amps
        const value = (apparent * factor) / 1000
        return {
          label: 'Real power', value, unit: 'kW',
          steps: [
            `Find apparent power: S = √3 × ${format(volts)} V × ${format(amps)} A ≈ ${format(apparent)} VA.`,
            `Multiply by the power factor: P = S × ${format(factor)} ≈ ${format(apparent * factor)} W.`,
            `Divide by 1,000 to convert watts to kilowatts: P ≈ ${format(value)} kW.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Transformer Ratio',
    description: 'Use the winding turns to find the secondary voltage of an ideal transformer.',
    icon: ArrowDownUp,
    methods: [{
      label: 'Secondary voltage',
      formula: 'Vₛ = Vₚ × (Nₛ ÷ Nₚ)',
      fields: [
        { label: 'Primary voltage', unit: 'V', example: '24' },
        { label: 'Primary winding', unit: 'turns', example: '400', positive: true },
        { label: 'Secondary winding', unit: 'turns', example: '200', positive: true },
      ],
      calculate: ([volts, primary, secondary]) => {
        const ratio = secondary / primary
        const value = idealSecondaryVoltage(volts, ratio)
        return {
          label: 'Secondary voltage', value, unit: 'V',
          steps: [
            `Find the secondary-to-primary turns ratio: Nₛ ÷ Nₚ = ${format(secondary)} ÷ ${format(primary)} = ${format(ratio)}.`,
            `An ideal transformer has the same voltage ratio: Vₛ = Vₚ × (Nₛ ÷ Nₚ).`,
            `Multiply the primary voltage by the turns ratio: ${format(volts)} V × ${format(ratio)} = ${format(value)} V.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Power Factor',
    description: 'Find the ratio of real power to apparent power for a load.',
    icon: Percent,
    methods: [{
      label: 'Power factor',
      formula: 'PF = P ÷ S',
      fields: [
        { label: 'Real power', unit: 'W', example: '800' },
        { label: 'Apparent power', unit: 'VA', example: '1000', positive: true },
      ],
      validate: ([watts, voltAmps]) => watts > voltAmps ? 'Real power must be at most the apparent power.' : '',
      calculate: ([watts, voltAmps]) => {
        const value = watts / voltAmps
        return {
          label: 'Power factor', value, unit: '',
          steps: [
            'Power factor is the real power delivered to a load divided by its apparent power.',
            `Substitute the inputs: PF = ${format(watts)} W ÷ ${format(voltAmps)} VA.`,
            `Divide to get ${format(value)}, a dimensionless ratio equal to ${format(value * 100)}%.`,
          ],
        }
      },
    }],
  },
  {
    name: 'Frequency & Wavelength',
    description: 'Explore the relation between wave speed, frequency, and wavelength.',
    icon: Waves,
    methodLabel: 'Solve for',
    methods: [
      {
        label: 'Wavelength (λ)',
        formula: 'λ = v ÷ f',
        fields: [
          { label: 'Wave speed', unit: 'm/s', example: '299792458', positive: true },
          { label: 'Frequency', unit: 'MHz', example: '100', positive: true },
        ],
        calculate: ([speed, megahertz]) => {
          const hertz = megahertz * 1_000_000
          const value = speed / hertz
          return {
            label: 'Wavelength', value, unit: 'm',
            steps: [
              `Convert megahertz to hertz: ${format(megahertz)} MHz × 1,000,000 = ${format(hertz)} Hz.`,
              'Rearrange the wave equation, v = λ × f, to isolate wavelength: λ = v ÷ f.',
              `Divide ${format(speed)} m/s by ${format(hertz)} Hz to get ${format(value)} m.`,
            ],
          }
        },
      },
      {
        label: 'Frequency (f)',
        formula: 'f = v ÷ λ',
        fields: [
          { label: 'Wave speed', unit: 'm/s', example: '299792458', positive: true },
          { label: 'Wavelength', unit: 'm', example: '3', positive: true },
        ],
        calculate: ([speed, meters]) => {
          const hertz = speed / meters
          return {
            label: 'Frequency', value: hertz / 1_000_000, unit: 'MHz',
            steps: [
              'Rearrange the wave equation, v = λ × f, to isolate frequency: f = v ÷ λ.',
              `Divide ${format(speed)} m/s by ${format(meters)} m to get ${format(hertz)} Hz.`,
              `Divide by 1,000,000 to get ${format(hertz / 1_000_000)} MHz.`,
            ],
          }
        },
      },
    ],
  },
]

const unitGroups = [
  { label: 'Voltage', units: [['mV', 0.001], ['V', 1], ['kV', 1000]] },
  { label: 'Current', units: [['μA', 0.000001], ['mA', 0.001], ['A', 1]] },
  { label: 'Resistance', units: [['Ω', 1], ['kΩ', 1000], ['MΩ', 1_000_000]] },
  { label: 'Power', units: [['mW', 0.001], ['W', 1], ['kW', 1000], ['MW', 1_000_000]] },
  { label: 'Energy', units: [['J', 1], ['Wh', 3600], ['kWh', 3_600_000]] },
  { label: 'Frequency', units: [['Hz', 1], ['kHz', 1000], ['MHz', 1_000_000], ['GHz', 1_000_000_000]] },
  { label: 'Capacitance', units: [['pF', 1e-12], ['nF', 1e-9], ['μF', 1e-6], ['F', 1]] },
  { label: 'Inductance', units: [['μH', 1e-6], ['mH', 1e-3], ['H', 1]] },
] satisfies { label: string; units: [string, number][] }[]

function example(method: Method) {
  return method.fields.map((field) => field.example)
}

function ResultPanel({ result, formula, inputs }: { result: Calculation | null; formula: string; inputs: {label:string; value:string}[] }) {
  const [before, save] = useState<{formula:string; result:Calculation; inputs: typeof inputs}>()
  const prior = before?.formula===formula && before.result.label===result?.label && before.result.unit===result?.unit ? before : undefined
  return (
    <div className="ee-calc-output">
      <div className="ee-calc-result" aria-live="polite" aria-atomic="true">
        <div className="ee-calc-result-label"><Zap size={17} /> {result?.label ?? 'Calculated result'}</div>
        {result ? (
          <p className="ee-calc-value">{format(result.value)}{result.unit && <> <span>{result.unit}</span></>}</p>
        ) : (
          <p className="ee-calc-placeholder">Enter values and select Calculate to see your result.</p>
        )}
        <span className="ee-calc-result-formula" role="math">{formula}</span>
      </div>
      <div className="ee-calc-steps">
        <h3><BookOpen size={18} /> Step-by-step solution</h3>
        {result ? (
          <ol>
            {result.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
        ) : (
          <p>Each step will appear here after you calculate.</p>
        )}
        {result && <details className="study-help"><summary>Ask ImmersEE · Check and compare</summary>
          <p>Use {formula}. {result.steps[0]}</p>
          <ResultVisual data={{ rows: [...inputs.map((v,i)=>({...v,before:prior?.inputs[i]?.value})), {
            label:result.label, value:format(result.value)+' '+result.unit,
            before:prior && format(prior.result.value)+' '+result.unit,
          }] }}/>
          <p>Keep the same method, change one input and calculate again. Does the result follow your prediction?</p>
          <button className="button secondary" type="button" onClick={()=>save({result,formula,inputs})}>Save calculator baseline</button>
        </details>}
      </div>
    </div>
  )
}

function CalculatorForm({ tool }: { tool: CalculatorTool }) {
  const [methodIndex, setMethodIndex] = useState(0)
  const method = tool.methods[methodIndex]
  const [inputs, setInputs] = useState(() => example(method))
  const [result, setResult] = useState<Calculation | null>(() => method.calculate(inputs.map(Number)))
  const [error, setError] = useState('')
  const Icon = tool.icon

  function reset(nextMethod = methodIndex) {
    const activeMethod = tool.methods[nextMethod]
    const values = example(activeMethod)
    setMethodIndex(nextMethod)
    setInputs(values)
    setResult(activeMethod.calculate(values.map(Number)))
    setError('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const numeric = inputs.map(Number)
    for (const [index, field] of method.fields.entries()) {
      const value = numeric[index]
      if (!inputs[index].trim() || !Number.isFinite(value)) {
        setError(`Enter a number for ${field.label.toLowerCase()}.`)
        return
      }
      if (value < 0 || (field.positive && value === 0)) {
        setError(`${field.label} must be ${field.positive ? 'greater than zero' : 'zero or greater'}.`)
        return
      }
      if (field.max !== undefined && value > field.max) {
        setError(`${field.label} must be between 0 and ${field.max}.`)
        return
      }
      if (field.unit === 'turns' && !Number.isSafeInteger(value)) {
        setError(`${field.label} requires a whole number of turns.`)
        return
      }
    }
    const methodError = method.validate?.(numeric)
    if (methodError) {
      setError(methodError)
      return
    }
    const calculated = method.calculate(numeric)
    if (!Number.isFinite(calculated.value)) {
      setError('The result is outside the supported numeric range. Try smaller input values.')
      return
    }
    setError('')
    setResult(calculated)
  }

  return (
    <div className="ee-calc-workbench">
      <form className="ee-calc-form" onSubmit={submit} noValidate>
        <div className="ee-calc-form-heading">
          <span className="ee-calc-icon"><Icon size={23} /></span>
          <div><h2>{tool.name}</h2><p>{tool.description}</p></div>
        </div>
        {tool.methods.length > 1 && (
          <label className="ee-calc-field">
            <span>{tool.methodLabel}</span>
            <select value={methodIndex} onChange={(event) => reset(Number(event.target.value))}>
              {tool.methods.map((item, index) => <option value={index} key={item.label}>{item.label}</option>)}
            </select>
          </label>
        )}
        {method.fields.map((field, index) => (
          <label className="ee-calc-field" key={field.label}>
            <span>{field.label}</span>
            <span className="ee-calc-number">
              <input
                type="number" inputMode="decimal"
                step="any"
                min={0}
                max={field.max}
                value={inputs[index]}
                onChange={(event) => {
                  const input = event.target.value
                  setInputs((values) => values.map((value, position) => position === index ? input : value))
                  setError('')
                  setResult(null)
                }}
              />
              {field.unit && <span>{field.unit}</span>}
            </span>
          </label>
        ))}
        <div className="ee-calc-actions">
          <button className="ee-calc-submit" type="submit">Calculate <ArrowRight size={17} /></button>
          <button className="ee-calc-reset" type="button" onClick={() => reset()} title="Reset example">
            <RotateCcw size={16} /> Reset
          </button>
        </div>
        {error && <p className="ee-calc-error" role="alert">{error}</p>}
      </form>
      <ResultPanel key={methodIndex} result={result} formula={method.formula}
        inputs={method.fields.map((field,i)=>({label:field.label,value:inputs[i]+' '+field.unit}))} />
    </div>
  )
}

function convert(value: number, from: [string, number], to: [string, number]): Calculation {
  const ratio = from[1] / to[1]
  const converted = value * ratio
  const unit = to[0]
  return {
    label: 'Converted value',
    value: converted,
    unit,
    steps: [
      `The conversion factor is ${format(from[1])} ÷ ${format(to[1])} = ${format(ratio)} ${unit}/${from[0]}.`,
      `Multiply the input by that factor: ${format(value)} ${from[0]} × ${format(ratio)} ${unit}/${from[0]}.`,
      `The result is ${format(converted)} ${unit}.`,
    ],
  }
}

function UnitConverter() {
  const [groupIndex, setGroupIndex] = useState(0)
  const [from, setFrom] = useState(1)
  const [to, setTo] = useState(0)
  const [value, setValue] = useState('12')
  const [result, setResult] = useState<Calculation | null>(() => convert(12, unitGroups[0].units[1], unitGroups[0].units[0]))
  const [error, setError] = useState('')
  const { units } = unitGroups[groupIndex]

  function reset(nextGroup = groupIndex) {
    const nextUnits = unitGroups[nextGroup].units
    setGroupIndex(nextGroup)
    setFrom(1)
    setTo(0)
    setValue('12')
    setError('')
    setResult(convert(12, nextUnits[1], nextUnits[0]))
  }

  function clearResult() {
    setResult(null)
    setError('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!value.trim() || !Number.isFinite(Number(value))) {
      setError('Enter a finite number to convert.')
      return
    }
    const converted = convert(Number(value), units[from], units[to])
    if (!Number.isFinite(converted.value)) {
      setError('The result is outside the supported numeric range.')
      return
    }
    setError('')
    setResult(converted)
  }

  return (
    <div className="ee-calc-workbench">
      <form className="ee-calc-form" onSubmit={submit} noValidate>
        <div className="ee-calc-form-heading">
          <span className="ee-calc-icon"><ArrowDownUp size={23} /></span>
          <div><h2>Electrical Unit Conversion</h2><p>Convert between common electrical engineering units.</p></div>
        </div>
        <label className="ee-calc-field">
          <span>Measurement</span>
          <select value={groupIndex} onChange={(event) => reset(Number(event.target.value))}>
            {unitGroups.map((group, index) => <option value={index} key={group.label}>{group.label}</option>)}
          </select>
        </label>
        <label className="ee-calc-field">
          <span>Value</span>
          <span className="ee-calc-number">
            <input
              type="number" inputMode="decimal"
              step="any"
              value={value}
              onChange={(event) => {
                setValue(event.target.value)
                clearResult()
              }}
            />
            <span>{units[from][0]}</span>
          </span>
        </label>
        <div className="ee-calc-unit-row">
          <label className="ee-calc-field">
            <span>From</span>
            <select value={from} onChange={(event) => {
              setFrom(Number(event.target.value))
              clearResult()
            }}>
              {units.map(([unit], index) => <option value={index} key={unit}>{unit}</option>)}
            </select>
          </label>
          <label className="ee-calc-field">
            <span>To</span>
            <select value={to} onChange={(event) => {
              setTo(Number(event.target.value))
              clearResult()
            }}>
              {units.map(([unit], index) => <option value={index} key={unit}>{unit}</option>)}
            </select>
          </label>
        </div>
        <div className="ee-calc-actions">
          <button className="ee-calc-submit" type="submit">Calculate <ArrowRight size={17} /></button>
          <button className="ee-calc-reset" type="button" onClick={() => reset()}><RotateCcw size={16} /> Reset</button>
        </div>
        {error && <p className="ee-calc-error" role="alert">{error}</p>}
      </form>
      <ResultPanel result={result} inputs={[{label:'Original quantity',value:value+' '+units[from][0]}]} formula={`1 ${units[from][0]} = ${format(units[from][1] / units[to][1])} ${units[to][0]}`} />
    </div>
  )
}

const calculators: (CalculatorTool | null)[] = [...tools, null, ...academicCalculators(format)]
const subjects = [
  { title: 'Circuit basics', tools: ['Ohm’s Law', 'Series Resistance', 'Parallel Resistance', 'Capacitance', 'Inductance'] },
  { title: 'Power and energy', tools: ['Electrical Power', 'Electrical Energy', 'Three-Phase Power', 'Power Factor', 'Apparent Power', 'Reactive Power', 'Efficiency'] },
  { title: 'AC and transients', tools: ['Frequency & Wavelength', 'Capacitive Reactance', 'Inductive Reactance', 'Impedance', 'Resonant Frequency', 'RC Time Constant', 'RL Time Constant'] },
  { title: 'Machines', tools: ['Transformer Ratio', 'Synchronous Speed', 'Slip'] },
  { title: 'Conversions', tools: ['Electrical Unit Conversion', 'RMS and Peak Conversion'] },
]
const searchName = (name: string) => name.trim().toLowerCase().replace(/[’']/g, '').replace(/-/g, ' ')
const calculatorMenu = calculators.map((tool) => tool ?? { name: 'Electrical Unit Conversion', icon: ArrowDownUp })

export default function Calculators() {
  const [selected, setSelected] = useState(0)
  const tool = calculators[selected]
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState('')
  const group = subjects.find(item => item.title === subject)
  const matches = calculatorMenu.map((entry, index) => ({ ...entry, index }))
    .filter(entry => (!group || group.tools.includes(entry.name)) && searchName(entry.name).includes(searchName(query)))

  return (
    <section className="ee-calculators" aria-labelledby="ee-calculators-title">
      <header className="ee-calc-page-header">
        <span className="ee-calc-page-icon"><Calculator size={28} /></span>
        <h1 id="ee-calculators-title">EE Calculators</h1>
        <p>Work through electrical engineering formulas with interactive examples and step-by-step solutions.</p>
      </header>
      <div className="ee-calc-layout">
        <aside className="ee-calc-menu" aria-label="Choose a calculator">
          <h2>Calculators</h2>
          <label className="calc-search">
            <span role="status">{matches.length} of {calculatorMenu.length} tools</span>
            <input type="search" placeholder="Find a calculator" aria-label="Find a calculator" value={query}
              onChange={event => setQuery(event.target.value)} />
          </label>
          <label className="calc-category">Topic
            <select value={subject} onChange={event => setSubject(event.target.value)}>
              <option value="">All topics</option>
              {subjects.map(item => <option key={item.title}>{item.title}</option>)}
            </select>
          </label>
          {!matches.length && <div className="calc-empty">
            <p>No tools match these filters. Your current inputs are still available.</p>
            <button type="button" onClick={() => { setSubject(''); setQuery('') }}>Clear filters</button>
          </div>}
          <div className="calc-options">
          {matches.map(({ name, icon: Icon, index }) => (
            <button
              className={index === selected ? 'ee-calc-menu-active' : undefined}
              aria-pressed={index === selected}
              key={name}
              type="button"
              onClick={() => setSelected(index)}
            >
              <Icon size={17} />
              <span>{name}</span>
            </button>
          ))}
          </div>
        </aside>
        {tool ? <CalculatorForm key={tool.name} tool={tool} /> : <UnitConverter />}
      </div>
      <p className="ee-calc-note">Use these idealized models for academic practice. Professional electrical design requires dedicated engineering calculations.</p>
    </section>
  )
}
