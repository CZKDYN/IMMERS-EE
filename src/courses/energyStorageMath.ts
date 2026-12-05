export const storageFraction = (mode:number,time:number) =>
  0.5 + [0,1,-1][mode]*0.12*(0.5+time%3)
