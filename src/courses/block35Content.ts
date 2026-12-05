import type { Course } from './types'
import { questions } from './questions'
import { Stability, Pid } from './block35'

export const block35: Course[] = [
  {
    id: "stability-concepts", title: "Stability concepts", category: 'control',
    objectives: ["Distinguish decay and growth after a disturbance","Identify equilibrium and interpret the sign of an exponential rate"],
    concept: "An equilibrium is a state that stays fixed if left alone. This unforced model is y′ = ay with equilibrium y = 0. A negative rate a makes small displacements shrink toward zero, while a positive a makes them grow. Every nonzero starting displacement has the same qualitative trend for a given rate.",
    application: "An abstract balance model can show how a disturbance fades or amplifies. The growing trace shows how a short observation can miss divergence when the initial displacement is small.",
    example: "Starting at 0.4 with a = −0.6 gives y(2) = 0.4e^(−1.2) ≈ 0.120. With a = 0.25 the same start gives y(2) = 0.4e^0.5 ≈ 0.659. Both begin at the same point with different rates.",
    investigation: "Predict whether doubling the initial displacement changes the stability class. Compare the two presets, play each trace and observe how the distance from the zero line evolves. Explain which feature determines the stability class.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "stability-concepts-lab", mode: 'VIS', controls: [{label:'Response preset',initial:0,choices:['Decaying','Growing']},{label:'Initial displacement',initial:0.4,min:0.2,max:0.6,step:0.1}], View: Stability, timed: true },
    questions: questions([
      ["What is the equilibrium of the displayed unforced model?","Zero displacement","The selected initial displacement","The value after eight time units","At zero displacement the derivative ay is zero, so the model stays there."],
      ["Which rate gives asymptotic stability in this model?","A negative rate","A positive rate","Any nonzero rate","For a negative rate the exponential factor approaches zero as time increases."],
      ["What effect does increasing the initial displacement have on class?","The class stays the same","The response changes from stable to unstable","The rate becomes more negative","Changing the starting amplitude scales the response while the sign of the fixed model rate stays the same."],
      ["What does the unstable trace illustrate?","Increasing separation from equilibrium","Tracking a changing reference","Random measurement noise","Positive a multiplies the nonzero displacement by an increasing exponential."],
      ["Why could a growing response look small early on?","A small initial displacement can remain small for a short time","The plotted model eliminates growth at finite time","The equilibrium moves with the output","The exponential growth factor starts at one and takes time to amplify a small initial value."],
    ]),
  },
  {
    id: "pid-controller-fundamentals", title: "PID controller fundamentals", category: 'control',
    objectives: ["Describe proportional, integral and derivative terms","Relate coefficients to a normalized response within a toy process"],
    concept: "The virtual process obeys y′ = −y + u with target 1. Define e = 1 − y and z′ = e. The controller uses u = P e + I z − D y′. P scales current error, I weights accumulated error and D opposes changes in the output. This implementation differentiates the measured output. A fixed-step numerical approximation starts with y = z = 0.",
    application: "The toy plot separates immediate correction, the effect of accumulated error and opposition to rapid output change. These are signal roles in a mathematical model.",
    example: "With P = 1 and I = D = 0 the equilibrium solves 0 = −y + (1 − y), so y = 0.5 and the remaining error is 0.5. With I > 0, any settled finite equilibrium requires z′ = e = 0.",
    investigation: "Predict the final output for P = 1 and I = 0. Compare the response after increasing I and observe the gap to the dashed line. Then change D with the other coefficients fixed and explain its effect on the early rise.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "pid-controller-fundamentals-lab", mode: 'VIS', controls: [{label:'Proportional coefficient',initial:1,min:0,max:3,step:0.1},{label:'Integral coefficient',initial:0.5,min:0,max:2,step:0.1},{label:'Derivative coefficient',initial:0.3,min:0,max:1.5,step:0.1}], View: Pid, timed: true },
    questions: questions([
      ["Which quantity contributes to the proportional term?","The current error","The accumulated output","The rate of change of the reference","The proportional contribution is P times the difference between target and output."],
      ["What does the integral state accumulate?","The signed error over time","Only positive measurements","The current derivative alone","The state z has derivative e, so positive and negative errors contribute with opposite signs."],
      ["What does this example differentiate?","The process output","The accumulated error only","The chosen P coefficient","This formulation uses negative D times the output derivative, opposing a rapid output change."],
      ["With P = 1 and I = D = 0, what is the equilibrium output?","0.5","1","2","The equilibrium balances −y and 1 − y, yielding 2y = 1."],
      ["Why is the displayed response approximate?","It advances the equations in finite time steps","The reference is chosen randomly each time","The time labels represent physical machine readings","A numerical integration uses increments of 0.02 and interpolates between computed samples."],
    ]),
  },
]
