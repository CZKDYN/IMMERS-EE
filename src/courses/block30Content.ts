import { select, type Course } from './types'
import { questions } from './questions'
import { Symbols, Schematic, SingleLine } from './block30'

export const block30: Course[] = [
  {
    id: "electrical-engineering-symbols", title: "Electrical engineering symbols", category: 'design',
    objectives: ["Match common symbol shapes with the roles described in a legend.","Use the legend when conventions vary."],
    concept: "Symbols compress a component or reference into a simple mark. Their meanings depend on drawing conventions and context. This glossary uses a zigzag for a resistor, a crossed circle for an indicator lamp, and stacked lines for an earth reference. The examples are individual marks.",
    application: "If a fictional legend uses a crossed circle for its indicator, all matching crossed circles in that legend represent the indicator role unless another notation says otherwise.",
    example: "A symbol glossary helps a student name what a drawing represents without assuming how a device looks or where it sits.",
    investigation: "Predict which symbol means indicator lamp. Choose each shape and watch the matching card highlight. Explain why the legend matters when more than one symbol convention exists.",
    reference: { title: "All About Circuits · Schematic symbols", url: "https://www.allaboutcircuits.com/textbook/reference/chpt-9/schematic-symbols/" },
    activity: { id: "electrical-engineering-symbols-lab", mode: 'VIS', controls: [select('Symbol shape',['Zigzag','Crossed circle','Stacked lines'])], View: Symbols, timed: false },
    questions: questions([
      ["What does the zigzag mean in this legend?","Resistor","Indicator lamp","Earth reference","The zigzag card matches the resistive element."],
      ["Which mark means indicator lamp here?","Crossed circle","Stacked lines","Zigzag","The crossed-circle card identifies a light-producing indicator."],
      ["What is the best source for an ambiguous symbol on a drawing?","Its legend","The symbol’s screen color","How large it was drawn","A legend states the convention used for that drawing."],
      ["Does a symbol usually show a component’s physical shape?","No, it identifies a role or component type","Yes, always at actual size","Yes, including material and dimensions","A mark abstracts information and drawing size has a separate meaning."],
      ["What do the stacked lines represent in this glossary?","An earth reference","A power converter","Three operating speeds","The label defines the reference in this set of examples."],
    ]),
  },
  {
    id: "schematic-diagram-interpretation", title: "Schematic diagram interpretation", category: 'design',
    objectives: ["Identify three functions in a fictional schematic.","Read a relationship independently of physical placement."],
    concept: "A schematic communicates component roles and relationships using symbols. It can place related functions next to each other on the page for clarity. In this read-only example dashed lines represent abstract links between a source, a transfer element and an indicator.",
    application: "The middle function in this example has two visible relationships. One shows the source side and the other shows the indication side. A page position alone does not define either relation.",
    example: "A learner can trace a fictional dependency by following the relations highlighted alongside a selected function.",
    investigation: "Predict which block touches two relations. Select each function and compare the highlighted paths. Explain why its apparent location on the page is separate from the functional relationship.",
    reference: { title: "All About Circuits · Schematic symbols", url: "https://www.allaboutcircuits.com/textbook/reference/chpt-9/schematic-symbols/" },
    activity: { id: "schematic-diagram-interpretation-lab", mode: 'VIS', controls: [select('Inspect function',['Source','Transfer element','Indicator'])], View: Schematic, timed: false },
    questions: questions([
      ["What does a schematic emphasize?","Functional relationships","Physical component measurements","The size of the paper only","Symbols and connecting marks show what relates to what."],
      ["Which block touches both dashed links?","Transfer element","Source alone","Indicator alone","The middle block has an adjacent relation on each side."],
      ["What does the indicator represent here?","A visible output","A route through a wall","The drawing’s scale","Its role is to show a result in the fictional system."],
      ["Do page positions define real placement?","No, positions help readers follow the diagram","Yes, every drawing is an installation map","Only for the middle block","Schematic positions usually improve readability rather than specifying physical coordinates."],
      ["What does the dashed style mean here?","An abstract relationship","A real cable dimension","Electrical insulation thickness","The legend defines dashed marks as functional links."],
    ]),
  },
  {
    id: "single-line-diagrams", title: "Single-line diagrams", category: 'design',
    objectives: ["Recognize aggregation in a single-line representation.","Trace a simplified energy path between grouped functions."],
    concept: "A single-line representation compresses a network into a small set of grouped links and symbols. A drawn line can represent a group of conductors or connections. In this fictional overview, the source, transfer and usage groups describe a high-level energy path.",
    application: "One illustrated link from a transfer group to a usage group can stand for several parallel elements in an expanded model. The simplified view records their shared role.",
    example: "Grouping helps readers see how major sections relate before they study more detailed models.",
    investigation: "Predict which group lies between source and usage. Select each grouped stage and play the marker. Describe the path and explain what detail is compressed into a single line.",
    reference: { title: "U.S. EIA · Electricity delivery to consumers", url: "https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php" },
    activity: { id: "single-line-diagrams-lab", mode: 'VIS', controls: [select('Inspect grouped stage',['Source group','Transfer group','Usage group'])], View: SingleLine, timed: true },
    questions: questions([
      ["Why use one line for a grouped link?","To simplify a high-level network description","To assert that exactly one conductor exists","To specify physical routing","The drawing can summarize several underlying connections with one mark."],
      ["Which stage is between source and usage?","Transfer group","Source group","Usage group","The transfer group is the middle stage in the illustrated path."],
      ["What does the moving dot represent?","A possible high-level energy path","A physical conductor being installed","A terminal position","The marker helps a learner trace the grouped relationships."],
      ["What can the usage group represent?","Aggregate demand","Only a single required device","Only the source","Grouped demand describes the combined role of several uses."],
      ["Does one line fix the number of underlying elements?","No, the representation aggregates details","Yes, it always fixes the count at one","Yes, only countable from the legend color","A single drawn link can summarize a more detailed network."],
    ]),
  },
]
