import { useMemo, useState } from 'react'
import AskTutorLink from '../tutor/AskTutorLink'
import { useTutorContext } from '../tutor/lessonContext'
import { Plot } from '../courses/graphics'
import { formatValue, formulaCatalog, type Formula, type FormulaId } from './formulaCatalog'

const number = (value: number) => formatValue.format(Math.abs(value) < 1e-10 ? 0 : value)

export default function FormulaExplorer({ id }: { id: FormulaId }) {
  const model: Formula = formulaCatalog[id]
  const [values, setValues] = useState(() => model.variables.map(item => item.initial))
  const { value, substitution, previousStep } = model.evaluate(values)
  const calculation = useMemo(() => ({ id, values }), [id, values])
  const tutorFormula = useMemo(() => ({
    kind: 'formula' as const, calculation, label: model.title,
    adjust: { controls: model.variables, change: (index: number, next: number) =>
      setValues(prior => prior.map((v, i) => i === index ? next : v)) },
    reading: number(value) + ' ' + model.unit,
  }), [calculation, model, value])
  useTutorContext(tutorFormula)
  const axis = model.variables[model.axis]
  const evaluateAt = (x: number) => model.evaluate(values.map((value, index) => index === model.axis ? x : value)).value
  const points = Array.from({ length: 33 }, (_, i) => evaluateAt(axis.min + (axis.max - axis.min) * i / 32))
  const min = Math.min(...points)
  const max = Math.max(...points)
  const margin = Math.max((max - min) * .08, .001)
  return <section className="formula-explorer" data-formula={id}>
    <h2>{model.title}</h2>
    <p className="formula-equation">{model.equation}</p>
    <p>{model.assumptions}</p>
    <div className="formula-inputs">{model.variables.map((variable, index) => <label key={variable.symbol}>
      <span>{variable.symbol} · {variable.label}{variable.unit && ' (' + variable.unit + ')'}</span>
      <input type="range" min={variable.min} max={variable.max} step={variable.step} value={values[index]}
        aria-label={variable.label} aria-valuetext={number(values[index]) + ' ' + variable.unit}
        onChange={event => setValues(values.map((value, i) => i === index ? Number(event.target.value) : value))} />
      <strong aria-hidden="true">{number(values[index])} {variable.unit}</strong>
    </label>)}</div>
    <ol className="formula-substitution">
      {previousStep && <li>{previousStep}</li>}
      <li>Substitute the inputs · {substitution}</li>
      <li>Evaluate · <output aria-label={model.output}>{number(value)} {model.unit}</output></li>
    </ol>
    <Plot label={model.output + ' versus ' + axis.label.toLowerCase()} xLabel={axis.label + (axis.unit ? ' (' + axis.unit + ')' : '')}
      yLabel={model.output + ' (' + model.unit + ')'} xMin={axis.min} xMax={axis.max} yMin={min - margin} yMax={max + margin}
      fn={evaluateAt} marker={values[model.axis]} legend={[model.output]} yUnit={model.unit} summary={model.relationship} />
    <AskTutorLink calculation={calculation} />
    <p className="formula-source"><a className="text-link" href={model.source.url}>{model.source.title} · {model.source.section}</a></p>
  </section>
}
