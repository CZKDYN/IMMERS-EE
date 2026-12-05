import { slider, select, type Course } from './types'
import { questions } from './questions'
import { Interface, Control } from './block23'

export const block23: Course[] = [
  {
    id: "human-machine-interfaces", title: "Human-machine interfaces", category: 'automation',
    objectives: ["Distinguish a displayed measurement, a target and an interpreted status.","Read the indicators as outputs of a fictional comparison."],
    concept: "A human-machine interface, or HMI, presents process information in a form people can interpret. In this mock panel a synthetic measurement, a comparison target and a status share one view. A narrow fictional band around the target gives the near-target state. Playback varies the synthetic reading around the baseline.",
    application: "At playback start, baseline 4 and target 7 show below target. If the baseline and target both read 7 at that instant, the status is near target.",
    example: "A clear display helps a student distinguish an observed reading from the target it is being compared with.",
    investigation: "Predict the status for a reading below the comparison target. Change both sliders and play the panel. Observe which readouts move and explain the difference between the measurement and the target.",
    reference: { title: "Encyclopaedia Britannica · Automation", url: "https://www.britannica.com/technology/automation" },
    activity: { id: "human-machine-interfaces-lab", mode: 'VIS', controls: [slider('Synthetic baseline','units',0,10,4,0.5), slider('Comparison target','units',0,10,7,0.5)], View: Interface, timed: true },
    questions: questions([
      ["What does HMI stand for?","Human-machine interface","Heat management index","High-motion inverter","An HMI is an interface between people and a system."],
      ["Which readout represents the comparison value?","Target","Status text","Displayed process value","The target is the value against which the synthetic reading is compared."],
      ["How does the panel describe 4 units against a target of 7 at playback start?","Below target","Above target","Exactly at target","Four is lower than seven and outside the mock near-target band."],
      ["Why show status as text as well as color?","The meaning is available without relying on color","Text changes the process","Color measures the target","A labeled state makes the indication easier to interpret."],
      ["What changes when playback runs?","The synthetic measurement varies around its baseline","An actual machine starts","The target automatically becomes the displayed value","Only the fictional reading varies during playback."],
    ]),
  },
  {
    id: "automated-control-concepts", title: "Automated control concepts", category: 'automation',
    objectives: ["Explain why feedback needs an observed process value.","Compare ideal corrected and uncorrected responses."],
    concept: "In feedback, observations return to a comparison function. A fictional process model uses the difference from a target to produce a corrective effect. In the activity the corrected result follows a simple exponential approach. The comparison case ignores the difference and stays at the initial value. The periodic replay shows independent examples.",
    application: "With initial value 2 and target 7, the starting difference is 5 units. After one relative time unit in the corrected model the remaining difference is 5e⁻¹, about 1.84 units.",
    example: "A feedback sketch helps distinguish observing a process from deciding how it should change, while a trace shows the effect over time.",
    investigation: "Predict which trace will approach the target. Change the comparison case and target, then play both. Follow the returned measurement and explain why observation alone does not change the uncorrected trace.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "automated-control-concepts-lab", mode: 'VIS', controls: [select('Comparison case',['Feedback correction','No correction']), slider('Fictional target','units',3,9,7)], View: Control, timed: true },
    questions: questions([
      ["What is returned in the feedback loop?","A process measurement","A replacement target every time","The mechanical housing","Feedback uses observed process output in a new comparison."],
      ["What is the starting difference between target 7 and initial value 2?","5 units","9 units","3.5 units","Subtract the current value from the target."],
      ["Which case closes the gap in this activity?","Feedback correction","No correction","Both by design","Only the corrected case acts on the difference."],
      ["What does the uncorrected trace do here?","Remains at the starting value","Instantly reaches the target","Always exceeds the target","The fictional comparison ignores the difference."],
      ["Why show a separate target trace?","To compare desired and observed values","To set equipment parameters","To replace the returned measurement","The dashed line makes the error visible relative to the process curve."],
    ]),
  },
]
