import { select, type Course } from './types'
import { questions } from './questions'
import { Documentation, Safety } from './block32'

export const block32: Course[] = [
  {
    id: "engineering-design-documentation", title: "Engineering design documentation", category: 'design',
    objectives: ["Locate purpose, assumptions, verification and revisions.","Explain why readers need to know which version was checked."],
    concept: "A design record explains an intended result, the conditions assumed, how the result was checked, and what changed between versions. Keeping these roles separate helps readers decide whether prior evidence still applies.",
    application: "A reviewer can follow a claim back to the test and the assumptions that give it meaning.",
    example: "If revision B changes the exhibit legend, the revision record explains why. A verification note can record whether a new reader interpreted the revised legend correctly.",
    investigation: "Predict where to look for why the legend changed. Inspect each section and explain which section supports a claim about the result.",
    reference: { title: "NASA · Systems Engineering Handbook", url: "https://www.nasa.gov/reference/systems-engineering-handbook/" },
    activity: { id: "engineering-design-documentation-lab", mode: 'VIS', controls: [select('Document section',['Purpose','Assumptions','Verification','Revision record'])], View: Documentation, timed: false },
    questions: questions([
      ["Which section states the intended result?","Purpose","Revision record","Verification","The purpose states the objective of the design."],
      ["Which section explains the model’s limits?","Assumptions","Revision record","The title","Assumptions explain what the model does and under what conditions."],
      ["Where is an observed check recorded?","Verification","Purpose","Document name","Verification records the basis for an expected result."],
      ["Where would a reader learn why the legend changed?","Revision record","Purpose alone","Viewer controls","The revision record connects a change to its reason."],
      ["Why identify the version?","To match evidence to the version evaluated","To make tests unnecessary","To replace assumptions","A test result describes the version that was actually evaluated."],
    ]),
  },
  {
    id: "electrical-safety-and-design-principles", title: "Electrical safety and design principles", category: 'design',
    objectives: ["Recognize warning signs in a fictional example.","Choose a safer awareness response and explain why."],
    concept: "Safety-aware design makes concerns visible and gives people a way to report them. A damaged enclosure, missing warning or unreviewed change can leave an important question unresolved. The activity focuses on noticing, stepping back and asking a supervising adult or reviewer.",
    application: "A review can catch a misunderstanding while a design is still a drawing.",
    example: "Two fictional drawings disagree about an indicator. Flagging the difference lets a reviewer confirm the intended behavior before the drawing is used.",
    investigation: "Predict what happens if the concern is ignored. Compare both illustrated responses and explain why asking for review addresses the uncertainty.",
    reference: { title: "HSE · Electrical safety overview", url: "https://www.hse.gov.uk/electricity/" },
    activity: { id: "electrical-safety-and-design-principles-lab", mode: 'VIS', controls: [select('Illustrated situation',['Damaged casing','Unclear warning','Unreviewed drawing change']), select('Awareness response',['Pause and seek review','Continue without review'])], View: Safety, timed: false },
    questions: questions([
      ["What is a safer response to visibly damaged casing?","Leave it alone and tell a supervising adult","Continue as if it were intact","Assume it is decorative","Visible damage is a reason to step back and report the concern."],
      ["Why flag unclear warning text?","Readers may misunderstand an important boundary","Every warning has identical meaning","Text affects only color","Clear wording helps readers know when they should stop and ask."],
      ["What if fictional drawings disagree?","Ask a reviewer to resolve the discrepancy","Guess which one is right","Ignore the difference","The reviewer can confirm what changed and what evidence applies."],
      ["What does the amber outcome indicate?","The concern remains unresolved","The example is approved","The flaw has been repaired","Continuing without review leaves the concern open in the model."],
      ["What does this activity practice?","Recognizing concerns and asking for help","Working on actual equipment","Choosing operating values","The fictional examples focus on awareness and communication."],
    ]),
  },
]
