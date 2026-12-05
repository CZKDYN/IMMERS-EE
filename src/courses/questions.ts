import type { Assessment } from './types'
// Author the correct choice first and vary its displayed position across the assessment.
export function questions(rows: [string,string,string,string,string][]): Assessment[] {
  return rows.map(([prompt,correct,other,third,explanation],i)=>{
    const options=[other,third]
    const answer=(i+1)%3
    options.splice(answer,0,correct)
    return {kind:'choice',format:'Concept check',prompt,options,answer,explanation}
  })
}
