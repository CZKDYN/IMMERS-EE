import { sinusoidalRealPower } from './learningMath.ts'

export type MeterKind = 'voltmeter' | 'ammeter' | 'ohmmeter' | 'multimeter' | 'wattmeter'

const quantities=[
  {name:'Potential difference', unit:'V', values:[1.5,2.8,4.2,5.1], explanation:'Potential difference is energy change per unit charge.'},
  {name:'Current', unit:'A', values:[0.2,0.6,0.9,1.3], explanation:'Current measures the rate at which charge crosses a section.'},
  {name:'Resistance', unit:'Ω', values:[2.4,4.7,6.8,8.2], explanation:'In an ideal linear element, resistance is the ratio of voltage to current.'},
]
export {quantities}

export const meterNames={
  voltmeter:'Voltmeter',ammeter:'Ammeter',ohmmeter:'Ohmmeter',multimeter:'Digital multimeter',wattmeter:'Wattmeter',
}
export const powerSamples=[
  {voltage:4,current:0.5,factor:1},
  {voltage:4,current:0.5,factor:0.5},
  {voltage:6,current:0.5,factor:0.5},
]

export function meterSample(kind:MeterKind,index:number) {
  if(kind==='wattmeter') {
    const {voltage,current,factor}=powerSamples[index]
    return {value:sinusoidalRealPower(voltage,current,factor),unit:'W',detail:'The fictional sinusoidal dataset uses '+voltage+' V RMS, '+current+' A RMS and power factor '+factor+'. The display reports real power.'}
  }
  if(kind==='multimeter') {
    const source=quantities[index]
    return {value:source.values[index],unit:source.unit,detail:source.name+'. '+source.explanation}
  }
  const source=quantities[kind==='voltmeter'?0:kind==='ammeter'?1:2]
  return {value:source.values[index],unit:source.unit,detail:source.explanation+' This reading comes from a synthetic sample.'}
}
