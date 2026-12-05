export const scopeTrace=(amplitude:number,frequency:number,x:number,time:number)=>
  amplitude*Math.sin(2*Math.PI*frequency*(x+time*0.26))
