export const radians=(degrees:number)=>degrees*Math.PI/180
export const inductionPeriod=3
export const inductionPhase=(t:number)=>2*Math.PI*t/inductionPeriod
export const inductionFlux=(amplitude:number,t:number)=>1+0.5*amplitude*Math.cos(inductionPhase(t))
export const inducedResponse=(amplitude:number,t:number)=>amplitude*Math.PI/inductionPeriod*Math.sin(inductionPhase(t))
