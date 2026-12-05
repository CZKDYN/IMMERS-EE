import { slider, select, type Course } from './types'
import { questions } from './questions'
import { Amplifier, Rectification, Digital } from './block17'

export const block17: Course[] = [
  {
    id: "operational-amplifier-fundamentals", title: "Operational amplifier fundamentals", category: 'electronics',
    objectives: ["Calculate the difference between two mathematical inputs.","Recognize output limiting on a transfer graph."],
    concept: "An operational amplifier responds to the difference of two input signals. This activity uses a finite chosen model gain and fictional output bounds. Between the bounds the curve follows y = G(signal − reference). Outside them it stays at a limit. The plot presents a mathematical relationship.",
    application: "At signal 0.35 pu and reference 0.10 pu, a gain of 2 gives 0.5 pu. An unclipped result of 1.4 pu appears as 1 pu in this example.",
    example: "Differential models describe why an amplifier can respond to changes between signals that share a common offset.",
    investigation: "Predict how shifting the reference moves the zero crossing. Vary the signal, reference and gain. Observe the marker and flat portions, then explain how the difference and output bounds determined the result.",
    reference: { title: "All About Circuits · Operational amplifiers", url: "https://www.allaboutcircuits.com/textbook/semiconductors/chpt-8/introduction/" },
    activity: { id: "operational-amplifier-fundamentals-lab", mode: 'VIS', controls: [slider('Signal input','pu',-1,1,0.25,0.05), slider('Reference input','pu',-1,1,0,0.05), slider('Model gain','',1,5,2)], View: Amplifier, timed: false },
    questions: questions([
      ["What is amplified before limiting?","The difference of the inputs","Their sum","The larger input alone","The model forms signal minus reference."],
      ["What output is produced when the two inputs match?","Zero","Positive limit","Negative limit","The input difference vanishes when both values are equal."],
      ["A difference of 0.25 at gain 2 gives what output?","0.5 pu","2.25 pu","0.125 pu","Multiply the difference by gain."],
      ["What does a flat region at +1 indicate?","The fictional upper limit has been reached","The gain became infinite","The reference was deleted","Above the bound the plotted output remains at +1."],
      ["What does greater gain do between the limits?","Makes the graph steeper","Makes the slope zero","Moves both limits outward","Gain is the slope of the linear region."],
    ]),
  },
  {
    id: "rectification-and-filtering-concepts", title: "Rectification and filtering concepts", category: 'electronics',
    objectives: ["Recognize full-wave rectification.","Explain how averaging changes ripple."],
    concept: "In full-wave rectification, the absolute value operation reflects the negative half cycles above zero. The smoothed illustration averages the most recent samples of this rectified waveform. This reduces changes between peaks and valleys. The activity models waveform shapes without component or circuit design.",
    application: "A sine sample of −0.7 becomes +0.7 under full-wave rectification. Averaging values around a dip can give a value greater than that instantaneous dip.",
    example: "A staged comparison helps explain why a one-polarity signal can still vary over time.",
    investigation: "Predict which transform removes negative samples and which reduces the remaining ripple. Select each mode, play the cursor and compare the dashed trace against the solid one. Explain why rectification alone gives a varying output.",
    reference: { title: "All About Circuits · Diodes and rectifiers", url: "https://www.allaboutcircuits.com/textbook/semiconductors/chpt-3/introduction-to-diodes-and-rectifiers/" },
    activity: { id: "rectification-and-filtering-concepts-lab", mode: 'VIS', controls: [select('Waveform transformation',['Original sine','Full-wave rectified','After smoothing'])], View: Rectification, timed: true },
    questions: questions([
      ["What does full-wave rectification do to −0.7?","Maps it to +0.7","Keeps it at −0.7","Maps it to zero","The absolute value makes a negative sample positive."],
      ["Is the rectified sine constant?","No, its magnitude still varies","Yes, it becomes a flat line","Yes, every sample is at the peak","The sign changes disappear and the magnitude still rises and falls."],
      ["What does the averaging stage reduce?","Variation between peaks and dips","The sampling time to zero","The whole signal to zero","Averages smooth local changes in the positive waveform."],
      ["How many peaks does a full-wave rectified sine have per source cycle?","Two","One","Four","The original positive peak and reflected negative peak are both positive."],
      ["What stays visible as a comparison during smoothing?","Original sine","A required component list","A physical connection diagram","The dashed original is a reference for the transformed blue trace."],
    ]),
  },
  {
    id: "digital-logic-fundamentals", title: "Digital logic fundamentals", category: 'electronics',
    objectives: ["Predict outputs of AND, OR and XOR.","Locate a selected input pair on a truth table."],
    concept: "Logic gates implement a rule on symbols 0 and 1. AND is true only for two true inputs. OR is true when at least one is true. XOR is true when the inputs differ. The symbols represent mathematical states in this lesson.",
    application: "With A = 1 and B = 1, AND and OR return 1. XOR returns 0 because the two inputs match.",
    example: "Truth tables let students compare rules without assuming how a physical device implements them.",
    investigation: "Predict which gate differs when both inputs are 1. Set the binary inputs and change gates. Compare the symbol, output and highlighted table row, then explain why the results differ.",
    reference: { title: "All About Circuits · Logic gates", url: "https://www.allaboutcircuits.com/textbook/digital/chpt-3/logic-gates/" },
    activity: { id: "digital-logic-fundamentals-lab", mode: 'VIS', controls: [select('Gate',['AND','OR','XOR']), select('Input A',['0','1']), select('Input B',['0','1'])], View: Digital, timed: false },
    questions: questions([
      ["What does AND return for 1 and 0?","0","1","2","AND requires both inputs to be true."],
      ["What does OR return for 1 and 0?","1","0","2","One true input is enough for OR."],
      ["What does XOR return for 1 and 1?","0","1","2","XOR returns one when the inputs differ."],
      ["What does the highlighted truth-table row show?","The currently selected input pair","The only legal input pair","The fastest gate","Every row is valid, and the highlight tracks the controls."],
      ["How many input pairs are there for two binary inputs?","Four","Two","Eight","Each input has two choices, giving 2 × 2 = 4 pairs."],
    ]),
  },
]
