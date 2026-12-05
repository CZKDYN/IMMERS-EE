import { slider, select, type Course } from './types'
import { questions } from './questions'
import { WiringConcept, Loads, Layout } from './block31'

export const block31: Course[] = [
  {
    id: "wiring-diagram-concepts", title: "Wiring diagram concepts", category: 'design',
    objectives: ["Distinguish an object symbol from an identifying tag and a relationship mark.","Explain what a legend can tell you about a fictional annotation."],
    concept: "Diagram readers distinguish the symbols that identify objects from labels or lines that describe relationships. This exercise represents those ideas using two fictional objects. A repeated tag marks their association in one view. A dashed line highlights the same association in the other.",
    application: "In this example both abstract objects carry the tag R. The legend says it associates them. Its repeated use does not change the object shapes.",
    example: "A reader can compare what a symbol names, what the label references and what the line means without assuming physical installation details.",
    investigation: "Predict what stays the same when the overlay changes. Compare both views and explain how the repeated tag and dashed mark highlight the same conceptual link.",
    reference: { title: "All About Circuits · Schematic symbols", url: "https://www.allaboutcircuits.com/textbook/reference/chpt-9/schematic-symbols/" },
    activity: { id: "wiring-diagram-concepts-lab", mode: 'VIS', controls: [select('Information overlay',['Identifier overlay','Relationship overlay'])], View: WiringConcept, timed: false },
    questions: questions([
      ["What does the repeated R tag represent here?","A shared association in the legend","A physical terminal identifier for real use","The size of an object","The tag has the fictional meaning stated by the lesson."],
      ["What stays the same when you toggle the overlay?","Both object outlines","The type of highlighted information","The exact text","The controls switch the annotations while the objects remain visible."],
      ["What does the dashed line represent here?","An abstract relationship","A measured wire length","The display resolution","The relationship overlay highlights the same association marked by the tag."],
      ["Why consult the legend before interpreting a mark?","It defines the convention used in this drawing","It changes what an object does","It makes every drawing identical","The same style can convey different meanings in different drawings."],
      ["Which text names an object in the exercise?","Object A","Tag R alone","The overlay title","The object name identifies a block, while the repeated tag describes its association."],
    ]),
  },
  {
    id: "electrical-load-fundamentals", title: "Electrical load fundamentals", category: 'design',
    objectives: ["Recognize load as energy use in a system model.","Compare a relative demand and its share of a fictional total."],
    concept: "A load receives and uses electrical energy. In a time snapshot, power describes the energy transfer rate. This activity gives three fictional demand categories and adjusts one category’s relative contribution. All values are normalized and describe a comparison, with no sizing rule.",
    application: "If the three normalized amounts are 3, 4 and 3 units, the total is 10. The middle category contributes 40 percent of this snapshot.",
    example: "A relative demand chart lets students see how a category’s share changes when other illustrated loads remain fixed.",
    investigation: "Predict which bar and total will change when you raise one category’s factor. Switch categories and compare the shares. Explain why a category can have the same absolute amount and a different share of the total.",
    reference: { title: "OpenStax · Electrical energy and power", url: "https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power" },
    activity: { id: "electrical-load-fundamentals-lab", mode: 'VIS', controls: [select('Illustrative demand category',['Display','Motion','Computation']), slider('Category activity factor','× baseline',0.5,2,1.5,0.25)], View: Loads, timed: false },
    questions: questions([
      ["What does a load do in the energy model?","Receives and uses electrical energy","Always generates electrical energy","Defines the graph’s unit","Loads describe energy use on the receiving side."],
      ["What is the total of 3, 4 and 3 normalized units?","10","7","12","The snapshot total is the sum of the three contributions."],
      ["What share is 4 out of a total of 10?","40 percent","4 percent","60 percent","Divide 4 by 10 and express it as a percentage."],
      ["Can an unchanged contribution have a smaller share?","Yes, if the total grows","No, share depends only on the contribution","Only if the category is renamed","Share depends on both the contribution and the total."],
      ["What does the teal bar identify?","The selected example category","An equipment rating","A required load setting","Color indicates the selected category in the fictional comparison."],
    ]),
  },
  {
    id: "conceptual-electrical-layouts", title: "Conceptual electrical layouts", category: 'design',
    objectives: ["Distinguish a conceptual zone outline from a relationship overlay.","Explain what the diagram says about functions without reading it as a physical plan."],
    concept: "A conceptual layout groups related functions into zones. Its boundaries provide a vocabulary for discussion. An optional relationship layer shows how the fictional source, transfer and use roles relate. Page positions and lines are diagram conventions for this exercise.",
    application: "A transfer zone can be drawn between the source and use functions to make their relationship easier to read. Changing the page position would not rewrite either function.",
    example: "Reviewers can discuss whether source, transfer and use roles are represented before moving to more detailed academic models.",
    investigation: "Predict which information appears in the relationship layer. Toggle it, select each zone and explain what the connection means while the zone outlines stay visible.",
    reference: { title: "U.S. EIA · Electricity delivery to consumers", url: "https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php" },
    activity: { id: "conceptual-electrical-layouts-lab", mode: 'VIS', controls: [select('Diagram layer',['Zone outlines','Relationships']), select('Study zone',['Source function','Transfer function','Use function'])], View: Layout, timed: false },
    questions: questions([
      ["What is the purpose of the zone outlines?","Group functions in the drawing","Give installation dimensions","Show measured energy loss","The shapes help readers organize the fictional roles."],
      ["What does the relationship layer add?","Conceptual links between the functions","Physical routing","Actual terminal names","The layer draws simplified relations between functional groups."],
      ["What does the use zone represent?","The end-use function","The physical address of a device","A voltage measurement tool","It stands for the role of receiving and using energy."],
      ["Does drawing a zone on the right fix real placement?","No, page position organizes the illustration","Yes, it specifies placement","Only for large loads","The conceptual layout shows roles without assigning physical positions."],
      ["Which role links the source and use functions in the example?","Transfer function","Use function only","The diagram title","The middle role represents the link between supply and use."],
    ]),
  },
]
