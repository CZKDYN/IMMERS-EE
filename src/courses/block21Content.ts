import { slider, select, type Course } from './types'
import { questions } from './questions'
import { Automation, PLC, Sensor } from './block21'

export const block21: Course[] = [
  {
    id: "introduction-to-industrial-automation", title: "Introduction to industrial automation", category: 'automation',
    objectives: ["Distinguish sensing, deciding and responding.","Trace information in a fictional automated process."],
    concept: "Automation uses observations, decisions and responses to carry out a defined process. A sensor supplies information, a controller interprets it, and a response changes the simulated process. The illustration uses a fictional object and gives no equipment operation sequence.",
    application: "In a drawing, a sensor reports that an object is present. A decision block recognizes that case and the response block lights a virtual symbol.",
    example: "Separating these roles makes it easier to discuss whether a problem is in observation, the decision rule or the simulated response.",
    investigation: "Predict where the fact that an object is present first enters the diagram. Select each stage and play the marker, then explain why a decision needs an observation.",
    reference: { title: "Encyclopaedia Britannica · Automation", url: "https://www.britannica.com/technology/automation" },
    activity: { id: "introduction-to-industrial-automation-lab", mode: 'VIS', controls: [select('Process focus',['Sense','Decide','Respond'])], View: Automation, timed: true },
    questions: questions([
      ["Which stage sees a change first?","Sensing","Response","Decision output","Sensing provides the first observation in this model."],
      ["Which stage evaluates the fictional condition?","Decision","Sensing","Mechanical response","The controller interprets the observation in the decision block."],
      ["Which stage shows the effect of the decision?","Response","Reference","Sensing","The response is the simulated effect after the decision."],
      ["What moves along the animated path?","A symbol for information","An object through a real machine","A command to an external device","The marker traces a fictional message in the diagram."],
      ["Why separate sensing from deciding?","An observation and its interpretation serve different roles","A sensor always makes the entire decision","The response has no cause","The two blocks explain how information becomes a decision."],
    ]),
  },
  {
    id: "programmable-logic-controllers", title: "Programmable logic controllers", category: 'automation',
    objectives: ["Identify input, decision and output functions in a generic PLC enclosure.","Predict output from two fictional status flags."],
    concept: "A programmable logic controller receives input information, evaluates defined conditions and produces output signals. The model shows conceptual blocks inside an enclosure. Its fictional rule displays output 1 if both the input and a separate permission flag are 1. The activity controls visual indicators only.",
    application: "With an input of 1 and permission of 0, the fictional result is 0. With both flags at 1, the result is 1.",
    example: "A functional block view helps distinguish an input signal from the physical output an automation system may represent.",
    investigation: "Predict the output with permission absent. Select the input and decision blocks and toggle both flags. Use the highlighted indicators and text to explain the result.",
    reference: { title: "Siemens · Programmable logic controllers", url: "https://www.siemens.com/global/en/products/automation/systems/industrial/plc.html" },
    activity: { id: "programmable-logic-controllers-lab", mode: '3D', controls: [select('Fictional input flag',['Inactive','Active']), select('Simulated permission',['Absent','Present'],1)], View: PLC, timed: false },
    questions: questions([
      ["Which block receives the fictional observation?","Input block","Housing","Output block","The input block represents information entering the controller."],
      ["What is shown when input = 1 and permission = 0?","Output 0","Output 1","Output 2","The rule requires both flags to be active."],
      ["What is the output when both flags are active?","1","0","2","Both conditions of the illustrated rule are satisfied."],
      ["What role does the decision block serve?","Evaluates the fictional rule","Supports the enclosure","Acts as the sensor itself","The controller interprets input information using a defined condition."],
      ["What do the lights represent?","Simulated status flags","Electrical connector locations","A real operating instruction","The lights show the state of the fictional inputs and result."],
    ]),
  },
  {
    id: "sensors", title: "Sensors", category: 'automation',
    objectives: ["Compare three conceptual sensor forms and purposes.","Connect an abstract stimulus to a readout."],
    concept: "A sensor responds to a physical quantity or condition and produces a signal that can be interpreted. The comparison represents proximity, light and temperature with generic shapes and normalized example curves. Increasing a stimulus can increase the readout. The example curves are fictional and omit calibration, range and noise.",
    application: "In the proximity example, the normalized response equals the stimulus. At 0.3 pu stimulus the readout is 0.3 pu. Other example curves may give a different result at the same normalized input.",
    example: "Choosing a useful sensor concept starts by identifying which quantity the process model needs to observe.",
    investigation: "Predict which part is exposed to the stimulus. Select each sensor concept and vary the slider. Compare the geometry and readout, then explain why different sensor concepts can have different response curves.",
    reference: { title: "Åström and Murray · Feedback Systems", url: "https://fbsbook.org/" },
    activity: { id: "sensors-lab", mode: '3D', controls: [slider('Illustrative stimulus','pu',0,1,0.3,0.1), select('Sensor concept',['Proximity','Light','Temperature'])], View: Sensor, timed: false },
    questions: questions([
      ["What does a sensor provide?","A signal related to an observed quantity","The process power supply","A decision rule for every system","Sensors supply information about an observation."],
      ["What quantity does the light example represent?","Light level","Mechanical position","Sound only","The concept selector chooses what type of stimulus is represented."],
      ["What is the proximity readout at 0.3 pu in the example?","0.3 pu","0.9 pu","Zero","This normalized comparison uses a one-to-one proximity curve."],
      ["What does a different plotted curve indicate?","A different input-to-output relationship","A real calibration for a device","That sensing has stopped","The fictional curves illustrate different response behavior."],
      ["What is the sensing face for?","Representing where the stimulus is observed","Computing the entire control rule","Serving as the response bar legend","The face identifies the region that interacts with the modeled stimulus."],
    ]),
  },
]
