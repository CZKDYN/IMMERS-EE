import { slider, select, type Course } from './types'
import { questions } from './questions'
import { Feedback, Transfer, Response } from './block34'

export const block34: Course[] = [
  {
    id: "feedback-systems", title: "Feedback systems", category: 'control',
    objectives: ["Follow the returned measurement and error.","Explain why measurement bias matters to feedback."],
    concept: "Feedback can correct a discrepancy only as it is observed. This fictional first-order process uses command 1 plus gain times measured error. A sensor offset adds to the true output before comparison. With gain K and offset b, the modeled steady output is 1 − Kb/(1+K).",
    application: "This model separates an error the controller sees from the actual difference relative to the true output.",
    example: "If gain is 1 and offset is +0.25, final output is 0.875 while the measured value is 1.125.",
    investigation: "Predict what a positive offset makes the controller see. Change offset and gain, play the signal path, then compare the error and output readouts.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "feedback-systems-lab", mode: 'VIS', controls: [slider('Correction gain','',0,3,1,0.5), slider('Measurement offset','pu',-0.5,0.5,0.25,0.25)], View: Feedback, timed: true },
    questions: questions([
      ["What value is returned by the sensor model?","Output plus offset","The desired reference alone","The controller gain","The fictional measurement adds a fixed offset to true output."],
      ["How is correction calculated?","Gain times measured error","Output divided by time","Offset times reference alone","The comparison supplies the error and the gain scales it."],
      ["Which value can differ from true output?","Measured output","The diagram title","Nominal time","A nonzero offset shifts the measurement."],
      ["At zero gain, what does the error contribute to the command?","Nothing","The full error","Twice the error","Multiplying the error by zero gives zero correction."],
      ["What is final output for K = 1 and b = 0.25?","0.875","1.25","0.5","Subtract one times 0.25 divided by two from one."],
    ]),
  },
  {
    id: "transfer-function-fundamentals", title: "Transfer function fundamentals", category: 'control',
    objectives: ["Recognize the role of transfer functions for linear models.","Compare unit-step traces from two presets with equal steady gain."],
    concept: "A transfer function describes the relationship between input and output of a linear time-invariant model starting from rest. The single-lag preset uses K/(τs+1). The two-lag preset squares the denominator. Their final outputs are the same for a unit step, but the second responds more slowly at first.",
    application: "Transfer functions group models by gain and response shape so students can compare them mathematically.",
    example: "With gain 1 and time scale 1, after one time unit the single lag is about 0.632. The two-lag formula 1 − (1+t)e⁻ᵗ gives about 0.264.",
    investigation: "Predict which model will rise faster from rest. Toggle the preset and vary gain and time scale. Compare the traces against the dashed final value.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "transfer-function-fundamentals-lab", mode: 'VIS', controls: [select('Model preset',['Single lag','Two identical lags']), slider('Steady gain K','',0.5,2,1,0.25), slider('Relative time scale τ','',0.5,2,1,0.25)], View: Transfer, timed: true },
    questions: questions([
      ["What does the transfer function relate?","Input and output of the linear model","Quiz items and answer keys","Two electrical terminals","It describes a mathematical input-to-output relationship."],
      ["Which preset rises more slowly at first for equal parameters?","Two identical lags","Single lag","They always coincide","Two successive lags make the early response more gradual."],
      ["What sets the final output for a unit step here?","Gain K","Time scale alone","Playback speed","Both presets have a steady gain K."],
      ["What does increasing τ do?","Stretches the response in time","Makes the final output automatically double","Changes the unit step amplitude","The time variable enters the formula through t divided by τ."],
      ["Why keep the same gain when comparing presets?","To compare response shape at a common final value","To cancel the time axis","To remove the difference in lag count","A shared final value makes the different transient shapes easier to see."],
    ]),
  },
  {
    id: "system-response", title: "System response", category: 'control',
    objectives: ["Read overshoot and peak time on a step-response graph.","Distinguish damping from the time scale in an underdamped model."],
    concept: "A time response describes how output evolves after an input changes. This example uses an ideal second-order system with damping ratio strictly between zero and one. That range can produce a first peak above the final value. The plot separates final value, first-peak time and overshoot.",
    application: "A step-response comparison helps students describe transient behavior and choose vocabulary for peaks and eventual behavior.",
    example: "If a response peaks at 1.25 and settles to 1, its first peak is 25 percent above the final value.",
    investigation: "Predict how higher damping affects the first peak. Adjust damping and relative frequency, play the graph and explain which control changes overshoot and which compresses time at fixed damping.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "system-response-lab", mode: 'VIS', controls: [slider('Damping ratio','',0.2,0.9,0.4,0.1), slider('Relative natural frequency','',1,2,1.5,0.25)], View: Response, timed: true },
    questions: questions([
      ["What is overshoot?","The amount a peak exceeds the final value","The time before input changes","The final output alone","Overshoot compares a transient maximum with the steady value."],
      ["If peak is 1.25 and final value is 1, what is overshoot?","25 percent","1.25 percent","75 percent","The excess is 0.25 relative to a final value of one."],
      ["What does higher damping do here?","Reduces overshoot","Raises every peak","Changes the final value","Greater damping decreases the transient peak in this model."],
      ["At fixed damping, what does higher natural frequency do?","Compresses the time response","Changes the final value","Eliminates the input step","A higher frequency makes the same normalized shape occur sooner."],
      ["What does the dashed horizontal line represent?","Final value 1","The first peak","The damping ratio","It gives the reference used for reading overshoot."],
    ]),
  },
]
