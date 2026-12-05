import { slider, select, type Course } from './types'
import { questions } from './questions'
import { Actuator, RelayContactor, Drive } from './block22'

export const block22: Course[] = [
  {
    id: "actuators", title: "Actuators", category: 'automation',
    objectives: ["Identify the housing and the moving shaft in a simple actuator model.","Compare a requested position with a simulated displacement."],
    concept: "An actuator converts an input into motion or force. This model has one axis of movement. Its shaft approaches a virtual request through a first-order response. The repeat shows the same fictional movement from an early sample. There is no physical load or machinery in this activity.",
    application: "With request 1 pu, the mathematical displacement is 1 − exp(−t) at normalized time t. At t = 1 it has reached about 0.63 pu.",
    example: "A motion sketch helps distinguish the position a controller requests from the position a virtual process has reached.",
    investigation: "Predict whether the flag will jump straight to the requested value. Select Shaft, change the virtual request and play. Observe the flag and readout, then relate their gradual movement to the modeled response.",
    reference: { title: "Encyclopaedia Britannica · Automation", url: "https://www.britannica.com/technology/automation" },
    activity: { id: "actuators-lab", mode: '3D', controls: [slider('Virtual position request','pu',0,1,0.45,0.05)], View: Actuator, timed: true },
    questions: questions([
      ["Which component translates in the model?","Shaft","Housing","Enclosure wall","The shaft changes position along the model axis."],
      ["What is an actuator’s high-level role?","Produce motion or force from an input","Only observe a stimulus","Only store a Boolean value","An actuator acts on a process through movement or force."],
      ["Does the ideal first-order response jump to the request?","No, it approaches it","Yes, it always changes instantly","It moves away from it","The exponential response closes the gap gradually."],
      ["What is displacement after one time unit for the example request 1?","About 0.63 pu","1 pu","0.37 pu","The rise is 1 minus exp(−1), about 0.63."],
      ["What does the colored flag represent?","Visible shaft movement","A sensor’s electrical wiring","A real operating position","The flag makes virtual movement easier to observe."],
    ]),
  },
  {
    id: "relays-and-contactors", title: "Relays and contactors", category: 'automation',
    objectives: ["Distinguish the control function from contact continuity.","Compare the roles of generic relays and contactors."],
    concept: "A relay can use one signal to change the state of contacts. A contactor uses the same broad idea for a power-control role. The model separates a conceptual magnetic control part from the illustrated path. It compares interrupted and continuous states and does not show terminal names or connections.",
    application: "In the interrupted state the fictional dot reaches the left side of a gap. In the continuous state it crosses the full path. The timing is illustrative.",
    example: "The two-state comparison illustrates how a signal function can be separate from the path whose continuity changes.",
    investigation: "Predict whether the marker can cross when the contact is separated. Compare the two generic device shapes and then toggle the observed state while playing. Explain which part changes and what that means for the illustrated path.",
    reference: { title: "Encyclopaedia Britannica · Relay", url: "https://www.britannica.com/technology/relay" },
    activity: { id: "relays-and-contactors-lab", mode: '3D', controls: [select('Observed contact state',['Interrupted','Continuous']), select('Device comparison',['Signal relay','Contactor'])], View: RelayContactor, timed: true },
    questions: questions([
      ["What changes when the conceptual path becomes continuous?","The contacts touch","The housing disappears","The coil moves out of view","Touching completes the illustrated path."],
      ["What is the coil block used to represent?","A magnetic control function","The entire output load","A plotted reference line","The coil illustrates a control function distinct from contact continuity."],
      ["What role is typically associated with a contactor?","Controlling a power path","Measuring light only","Storing chemical energy","Contactors are associated with power-control roles."],
      ["Where does the marker stop in the interrupted state?","Before the gap","Beyond the opposite end","In the housing label","There is no continuous path across the illustrated separation."],
      ["Does the shape comparison prescribe connections?","No, it shows functional parts","Yes, the colored boxes are terminal labels","Yes, the moving dot is a wiring route","The module compares generic parts and continuity only."],
    ]),
  },
  {
    id: "variable-frequency-drives", title: "Variable frequency drives", category: 'automation',
    objectives: ["Identify the input, intermediate link and output functions.","Relate normalized electrical frequency to rotating-field speed in a fixed-pole model."],
    concept: "A variable frequency drive can supply an AC output with a different electrical frequency. The model shows input conversion, an intermediate DC link and an abstract output stage. The lesson plots an ideal sine and compares its frequency with rotating-field speed for a fixed pole count. Real waveform details, load behavior and commissioning are outside the model.",
    application: "At 0.5 pu frequency, two reference cycles contain one cycle of the modeled waveform. For the same pole count, field speed is 0.5 pu.",
    example: "The abstract model connects a waveform’s cycle rate with a field rotation rate used in basic machine theory.",
    investigation: "Predict what half frequency does to the number of peaks. Select the functional blocks and change the relative frequency, then play. Compare the motion and waveform, and explain why this is a field-speed comparison.",
    reference: { title: "MIT OpenCourseWare · Electric Machines course notes", url: "https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/pages/course-notes/" },
    activity: { id: "variable-frequency-drives-lab", mode: '3D', controls: [slider('Model relative frequency','pu',0.25,1,0.5,0.25)], View: Drive, timed: true },
    questions: questions([
      ["Which block sits between input and output in the diagram?","DC link","Housing only","Motor shaft","The DC link represents an intermediate energy stage."],
      ["How does increasing electrical frequency change the ideal trace?","More cycles fit in the same time","The trace becomes constant DC","Cycle height must double","Frequency controls how often the trace repeats."],
      ["What is relative field speed at 0.5 pu for a fixed pole count?","0.5 pu","1 pu","2 pu","In the ideal comparison, speed scales with frequency when the pole count stays fixed."],
      ["Does the rotating marker predict actual loaded shaft speed?","No, it illustrates a field-speed relationship","Yes, for any load","Yes, without other assumptions","The example does not simulate mechanical load or motor slip."],
      ["What does the output block represent?","An ideal AC waveform stage","A direct heat source","A physical terminal diagram","The output is shown as a normalized waveform only."],
    ]),
  },
]
