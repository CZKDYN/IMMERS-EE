import { slider, select, type Course } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block26')
const Wattmeter = lazyActivity(loadLab, 'Wattmeter')
const Uncertainty = lazyActivity(loadLab, 'Uncertainty')

export const block26: Course[] = [
  {
    id: "wattmeter", title: "Wattmeter", category: 'instrumentation',
    objectives: ["Distinguish real power from apparent power.","Interpret synthetic watt readings from three AC scenarios."],
    concept: "A wattmeter reports real power. In this fictional sinusoidal comparison, average real power is P = Vrms Irms cos φ, where φ is the phase difference. The RMS product alone is apparent power. The model displays prepared data and gives no physical measurement procedure.",
    application: "At 4 V RMS and 0.5 A RMS with power factor 0.5, the model gives 4 × 0.5 × 0.5 = 1 W. The RMS product is 2 VA.",
    example: "A real-power readout explains why two examples with the same RMS voltage and current can have different average energy transfer rates.",
    investigation: "Predict which dataset has the same RMS product as the first and smaller real power. Select the display and switch datasets. Observe the reading and explain the role of power factor.",
    reference: { title: "OpenStax · Electrical energy and power", url: "https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power" },
    activity: { id: "wattmeter-lab", mode: '3D', controls: [select('Synthetic RMS dataset',['In phase','Same RMS magnitudes, lower power factor','Higher RMS voltage'])], View: Wattmeter, timed: false },
    questions: questions([
      ["What does W represent on the display?","Watts of real power","Volts of potential difference","Amperes of current","The shown value represents average real power."],
      ["What is the RMS product at 4 V and 0.5 A?","2 VA","8 VA","0.125 VA","Multiply the RMS magnitudes to get apparent power."],
      ["At a factor of 0.5, what real power corresponds to that 2 VA product?","1 W","2 W","4 W","Real power equals apparent power multiplied by the factor in this model."],
      ["What is the power factor when ideal sine voltage and current are in phase?","1","0","0.5","The cosine of zero phase difference is one."],
      ["Can equal RMS magnitudes give unequal real power?","Yes, if power factor differs","No, the watt reading is fixed by magnitudes alone","Only if the unit changes","A phase difference changes the average real power in this sinusoidal comparison."],
    ]),
  },
  {
    id: "measurement-accuracy-and-uncertainty", title: "Measurement accuracy and uncertainty", category: 'instrumentation',
    objectives: ["Distinguish scatter from an offset relative to a known reference.","Read the sample mean and its illustrative standard error."],
    concept: "Accuracy is closeness to an appropriate reference. Repeatability is about scatter across repeated observations. The toy signal adds a fixed offset and a repeatable noise sequence to a known reference of 10 units. The band shows s/√n on either side of the mean, using the standard-error formula for independent sampling as an illustration.",
    application: "If independent observations have sample spread s = 0.8 and n = 16, the illustrative standard error is 0.8/4 = 0.2 units. A shared offset is not accounted for by that band.",
    example: "Breaking uncertainty into spread and possible bias helps explain why a tight group of readings can still miss a reference.",
    investigation: "Predict which slider mainly shifts the whole group. Vary noise, count and offset separately. Compare the scatter, mean and band, then explain why a narrow band can still sit away from the reference.",
    reference: { title: "NIST · Guidelines for evaluating and expressing uncertainty", url: "https://www.nist.gov/pml/nist-technical-note-1297" },
    activity: { id: "measurement-accuracy-and-uncertainty-lab", mode: 'VIS', controls: [slider('Noise scale','units',0.2,1.4,0.6,0.2), slider('Sample count','',4,16,8), slider('Added offset','units',-1,1,0,0.25)], View: Uncertainty, timed: false },
    questions: questions([
      ["Which control mainly shifts the whole sample group?","Added offset","Sample count alone","Camera zoom","An offset adds the same amount to every sample."],
      ["What does a larger noise scale usually do to these points?","Spreads them farther apart","Removes the reference","Makes every reading equal","The noise control multiplies the deviations."],
      ["What is the illustrative standard error for s = 0.8 and n = 16?","0.2 units","0.8 units","3.2 units","The formula divides 0.8 by the square root of 16."],
      ["Can tightly grouped readings have poor accuracy?","Yes, if the group is offset","No, small spread guarantees accuracy","Only when there is one point","Scatter and closeness to a known reference are different properties."],
      ["What does the dashed line represent?","The known reference of 10","The highest sample","The edge of the uncertainty band","The known value stays fixed while the data and mean change."],
    ]),
  },
]
