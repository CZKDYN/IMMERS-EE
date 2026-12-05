import { slider, select, type Course } from './types'
import { questions } from './questions'
import { Introduction, OpenLoop, ClosedLoop } from './block33'

export const block33: Course[] = [
  {
    id: "introduction-to-control-systems", title: "Introduction to control systems", category: 'control',
    objectives: ["Identify inputs, systems and outputs.","Read a simple time response to an input change."],
    concept: "A control-system model separates the input from the process and observed output. The activity uses a first-order process with unit steady gain and a time constant of one. A constant input u gives y(t) = u(1 − e⁻ᵗ) from rest.",
    application: "A model can show delays between a fictional request and an observed result.",
    example: "At input 1, the modeled output is about 0.632 after one relative time unit and approaches 1 over time.",
    investigation: "Predict whether output immediately equals the input. Adjust the input, play the path, and compare the chart’s marker with the dashed line. Explain the difference between the input and the output.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "introduction-to-control-systems-lab", mode: 'VIS', controls: [slider('Abstract input','pu',0.25,2,1,0.25)], View: Introduction, timed: true },
    questions: questions([
      ["Which block applies the mathematical rule?","The system","The input number alone","The heading","The system transforms the input according to the model."],
      ["Why is initial output below the step input?","The state responds gradually","The input is missing","There is negative time","A first-order process cannot instantaneously change its state in this model."],
      ["At one time unit, what fraction of the final value has been reached?","About 0.632","Exactly one","About 0.368","The response fraction is one minus e to the power minus one."],
      ["What happens to final output when input doubles in the linear model?","It doubles","It stays fixed","It halves","The fixed steady gain is one, so final output scales with input."],
      ["What does the dashed line represent?","The input level","A second measured output","Zero by definition","The line helps compare the requested level with the gradual response."],
    ]),
  },
  {
    id: "open-loop-control", title: "Open-loop control", category: 'control',
    objectives: ["Identify an open-loop command path.","Explain why a disturbance can change the output without changing the command."],
    concept: "An open-loop controller sends a command without using a measured output to adjust it. Here a first-order process receives the fixed command and, from time 2 onward, a signed disturbance. Each step contributes a gradual response. The command and disturbance are fictional normalized values.",
    application: "This comparison helps distinguish an expected output from what a model predicts when conditions change.",
    example: "A command of 1 and a sustained disturbance of +0.5 give a long-time output of 1.5 in the toy model. The command remains 1.",
    investigation: "Predict the long-time output with a positive disturbance. Change both sliders and replay after time 2. Explain why the dashed command stays level even when the output drifts away.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "open-loop-control-lab", mode: 'VIS', controls: [slider('Fixed command','pu',0.5,2,1,0.25), slider('Added disturbance','pu',-0.5,0.5,0.5,0.25)], View: OpenLoop, timed: true },
    questions: questions([
      ["Which information is absent from an open-loop command here?","Measured output used for correction","The chosen command value","An initial state","The command does not depend on the observed result."],
      ["When does the modeled disturbance begin?","At time 2","At time 0","After the chart ends","The disturbance becomes an additional input at the marked instant."],
      ["What is long-time output for command 1 and disturbance +0.5?","1.5","0.5","1","Both sustained inputs contribute to the final output."],
      ["Can the output change while the command stays fixed?","Yes, the disturbance can change it","No, a fixed command fixes every output","Only if the reference is erased","The process is driven by both the command and the disturbance."],
      ["What distinguishes the dashed trace from the blue trace?","It shows command, while blue shows output","It is the disturbance waveform","The colors show identical values at all times","The dashed line remains fixed and the output evolves over time."],
    ]),
  },
  {
    id: "closed-loop-control", title: "Closed-loop control", category: 'control',
    objectives: ["Identify the error and returned measurement.","Compare disturbed open- and closed-loop responses in one toy model."],
    concept: "A closed loop uses measured output to form an error relative to a reference. In this example a fixed command of 1 is supplemented by twice the error when feedback is on. For a unit first-order process and a constant disturbance d, the final result is 1 + d/3 with feedback and 1 + d without it.",
    application: "Comparing both traces shows how feedback can reduce the effect of a sustained disturbance in this ideal case.",
    example: "With d = −0.5, open-loop final output is 0.5 and the closed-loop value is about 0.833. The difference from the reference is smaller with feedback.",
    investigation: "Predict which trace stays closer to the target after a negative disturbance. Toggle feedback and replay. Follow the returning arrow and explain why the correction depends on the measurement.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "closed-loop-control-lab", mode: 'VIS', controls: [select('Feedback state',['Feedback on','Feedback off']), slider('Fictional disturbance','pu',-0.75,0,-0.5,0.25)], View: ClosedLoop, timed: true },
    questions: questions([
      ["What returns along the feedback path?","A measurement of the output","A new reference each instant","A copy of the disturbance only","Feedback uses output information in the next comparison."],
      ["How is error defined in this model?","Reference minus measured output","Output plus reference","The sign of time","The error indicates the gap between desired and observed values."],
      ["What is closed-loop final output for d = −0.5?","About 0.833","0.5","1.5","Substituting into one plus d divided by three gives about 0.833."],
      ["Does this proportional example remove all disturbance error?","No, some steady error remains","Yes, it always reaches exactly one","Only with feedback off","The final value still includes one third of the disturbance."],
      ["What changes when feedback is disabled?","Correction no longer uses error","The measured output stops existing","The disturbance vanishes","The comparison can still show an output, but its measurement no longer affects the command."],
    ]),
  },
]
