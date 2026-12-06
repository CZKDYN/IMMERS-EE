import type { Course } from './types'
import { select } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block10')
const Distribution = lazyActivity(loadLab, 'Distribution')
const Substation = lazyActivity(loadLab, 'Substation')
const Tower = lazyActivity(loadLab, 'Tower')

export const block10: Course[] = [
  {
    id: "electrical-distribution", title: "Electrical distribution", category: 'power',
    objectives: ["Trace the local branch that supplies a group of consumers.","Reconcile local supply with ideal branch demands."],
    concept: "Distribution links a regional supply to many relatively local consumers. In the branch model, several consumers share one supply. In a steady, lossless snapshot the sum of branch powers equals the supply power. Real networks can have more paths and their loads vary over time.",
    application: "A schematic helps distinguish the common distribution path from the branches serving different groups of consumers.",
    example: "A fictional local supply delivers 10 power units to branches that draw 2, 3 and 5 units. The school branch’s share is 3/10 = 30% of the supply.",
    investigation: "Predict which branch has the largest share. Select each consumer and animate its path. Compare the labels with your prediction and explain why the shared path still carries the sum of all three.",
    reference: {title: "U.S. EIA · Electricity delivery to consumers", url: "https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php"},
    activity: { id: "electrical-distribution-lab", mode: 'VIS', controls: [select('Study branch',['Homes','School','Workshops'])], View: Distribution, timed: true },
    questions: questions([
      ["Where does distribution appear in the simplified chain?","Between bulk transfer and local consumers","Before generation","Inside each electricity source","Distribution carries energy through local branches to end users."],
      ["If demands are 2, 3 and 5 units, what supply power is needed in this lossless snapshot?","10 units","5 units","30 units","Add the powers of the three branches."],
      ["Which branch accounts for 30% of the stated total?","School","Homes","Workshops","The school's 3 units make up three tenths of the total."],
      ["What does selecting a branch do in this learning model?","Highlights its study path","Disconnects other branches","Sets the consumer’s demand","The selector changes the trace and leaves the scenario’s assigned powers fixed."],
      ["What changes in a real example if consumers increase their total demand?","The required supply power generally rises","All source losses vanish","Distribution becomes generation","The supply must account for the changed load plus network losses."],
    ]),
  },
  {
    id: "electrical-substations", title: "Electrical substations", category: 'power',
    objectives: ["Distinguish collection points, transformation and mechanical support.","Explain a high-level change in voltage level along an energy path."],
    concept: "A substation links parts of a power network. Transformers can change voltage magnitude, collection points connect groups of electrical paths, and structures support the equipment. The viewer arranges symbolic objects to explain their roles and traces an abstract energy path.",
    application: "A block diagram can indicate where the description of a network changes from bulk transfer to a local region served at another voltage level.",
    example: "If a lossless fictional transfer passes 1 normalized unit of power across two voltage levels, the output still carries 1 unit of power. The corresponding ideal current changes inversely with voltage.",
    investigation: "Predict which object accounts for a voltage change. Select the objects, then move through Arrival, Voltage conversion and Departure while the marker plays. Explain what is being transferred through each stage.",
    reference: {title: "U.S. EIA · Electricity delivery to consumers", url: "https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php"},
    activity: { id: "electrical-substations-lab", mode: '3D', controls: [
      { ...select('Energy path segment', ['Arrival', 'Voltage conversion', 'Departure']),
        visibleWhen: values => values[1] === 0 },
      select('Equipment study', ['Substation overview', 'Current transformer', 'Voltage transformer', 'Disconnect switch']),
      { ...select('Current transformer study stage', ['Primary path', 'Magnetic coupling', 'Secondary signal']),
        visibleWhen: values => values[1] === 1 },
      { ...select('Voltage transformer study stage', ['Applied voltage', 'Magnetic coupling', 'Scaled secondary']),
        visibleWhen: values => values[1] === 2 },
      { ...select('Observed contact geometry', ['Contacts together', 'Visible isolation gap']),
        visibleWhen: values => values[1] === 3 },
    ], View: Substation, timed: true },
    questions: questions([
      ["Which object represents a voltage-level change?","Transformer","Pedestal","A page label","A transformer couples electrical energy between circuits at different voltage amplitudes."],
      ["What does the moving dot convey?","Conceptual energy transfer","Instructions for operating a device","An individual electron traversing the network","The marker traces a symbolic sequence of energy transfer roles."],
      ["What role does a collection point play in this model?","It represents a shared point for grouping paths","It creates energy","It supports the entire model mechanically","The collection objects represent a common point for distributing or collecting energy flow."],
      ["What does a lossless transformer do to total transferred power?","Preserves it","Doubles it","Stops transfer","An ideal transformer transfers the same power between sides while changing the voltage and current relationship."],
      ["Why does the diagram show the support?","To distinguish mechanical support from electrical function","To prescribe a location for equipment","To indicate a voltage level","The pedestal and base illustrate a separate structural purpose."],
    ]),
  },
  {
    id: "transmission-towers-and-insulators", title: "Transmission towers and insulators", category: 'power',
    objectives: ["Identify the distinct mechanical roles of a tower and its insulating supports.","Explain how insulating material separates conductive parts electrically."],
    concept: "The tower supports the span mechanically. The insulating support carries mechanical force between the line and the frame while opposing charge transfer. A potential difference can produce an electric field across insulating material, including the surrounding air. The field overlay is qualitative and the object geometry is conceptual.",
    application: "In a spatial view, students can follow the support path separately from the electrical path. A connection that carries mechanical force can still be an electrical barrier.",
    example: "If a sketch uses two distinct electric potentials across an insulating region, their difference can produce an electric field while the insulating material carries negligible steady conduction in the ideal model.",
    investigation: "Predict which component touches the span and supports it without providing a conducting path. Orbit the model, select the insulators and turn on the overlay. Explain why showing a field in that region is consistent with insulation.",
    reference: {title: "OpenStax · Conductors and insulators", url: "https://openstax.org/books/university-physics-volume-2/pages/5-2-conductors-insulators-and-charging-by-induction"},
    activity: { id: "transmission-towers-and-insulators-lab", mode: '3D',
      controls: [select('Overlay', ['Geometry only', 'Conceptual field and insulation'])],
      View: Tower, timed: true, animateWhen: values => values[0] === 1 },
    questions: questions([
      ["Which part provides the main mechanical frame?","Tower","Conducting span","Electric field","The tower frame supports the span through the supporting parts."],
      ["What does an insulator do in the conceptual model?","Supports the span and resists electrical conduction toward the frame","Creates electrical energy","Holds no mechanical load","An insulator can be mechanically connected while opposing conduction."],
      ["Can an electric field exist in an insulating region?","Yes","Only if the material is metallic","Only if the potential difference is zero","A field can exist across regions where steady conduction is negligible."],
      ["Which part is intended to carry the electrical path?","Conductor","Insulator discs","Tower bracing","The conductor represents the path for charge motion along the span."],
      ["What is the purpose of the overlay?","Show the insulating region qualitatively","Set a safe distance","Measure local field magnitude","The contours focus attention on electrical separation and do not encode a quantitative field solution."],
    ]),
  },
]
