import { slider, type Course } from './types'
import { questions } from './questions'
import { Force, MagneticCircuit } from './block29'

export const block29: Course[] = [
  {
    id: "electromagnetic-force", title: "Electromagnetic force", category: 'magnetism',
    objectives: ["Relate magnetic force direction to a vector cross product.","Predict when the magnetic part of the force vanishes."],
    concept: "For a positive test charge moving through a magnetic field, the magnetic force is q times v cross B. In the lesson the magnitudes are fixed and both input vectors are in one plane. The force is perpendicular to that plane, with a signed normal component equal to the sine of field angle minus motion angle.",
    application: "A motion direction of 0° and a field direction of 90° give +1 pu along the positive normal. Interchanging their directions gives −1 pu.",
    example: "Vector arrows show how direction alone can change both the magnetic force magnitude and its sign.",
    investigation: "Predict the force when both directions are equal. Rotate both inputs and orbit the scene. Compare the zero case with a perpendicular case, then explain why the arrow reverses when the vector order reverses.",
    reference: { title: "OpenStax · Motion of a charged particle in a magnetic field", url: "https://openstax.org/books/university-physics-volume-2/pages/11-3-motion-of-a-charged-particle-in-a-magnetic-field" },
    activity: { id: "electromagnetic-force-lab", mode: '3D', controls: [slider('Motion direction','°',0,315,0,45), slider('Magnetic field direction','°',0,315,90,45)], View: Force, timed: false },
    questions: questions([
      ["What is the force when v and B are parallel?","Zero","Its maximum magnitude","Always negative","The cross product of parallel vectors vanishes."],
      ["Where is a nonzero force relative to both input vectors?","Perpendicular to both","Parallel to motion","Along the field","A cross product is perpendicular to its two input vectors."],
      ["What does reversing the order of v and B do?","Reverses the force direction","Makes force twice as large","Changes only its color","Swapping the order negates a cross product."],
      ["At what relative angle is the magnitude maximal?","90°","0°","180°","The absolute sine reaches one for perpendicular vectors."],
      ["What does the signed readout describe?","Direction and size along the chosen normal","A real field setting","The mass of the particle","The sign indicates the side of the plane and the magnitude gives the relative force."],
    ]),
  },
  {
    id: "magnetic-circuits", title: "Magnetic circuits", category: 'magnetism',
    objectives: ["Identify magnetic drive, reluctance and flux in a lumped model.","Read the slope and sample on a normalized flux graph."],
    concept: "A magnetic circuit is a simplified model of a flux path. Magnetic drive represents magnetomotive force and reluctance describes opposition to flux. In a linear toy model, flux equals drive divided by reluctance. The diagram assumes constant parameters and does not model leakage or saturation.",
    application: "At drive 1 and reluctance 2, flux is 1/2 = 0.5 pu. At the same drive and reluctance 4, flux is 0.25 pu.",
    example: "A lumped model lets students compare mathematical flux paths without solving the field at every point.",
    investigation: "Predict what doubling reluctance does to the graph. Change the parameters, compare line width and the plot cursor, then explain which quantity is the slope’s reciprocal.",
    reference: { title: "MIT OpenCourseWare · Electric Machines course notes", url: "https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/pages/course-notes/" },
    activity: { id: "magnetic-circuits-lab", mode: 'VIS', controls: [slider('Normalized magnetic drive','pu',0,2,1,0.25), slider('Normalized reluctance','pu',1,4,2,0.5)], View: MagneticCircuit, timed: false },
    questions: questions([
      ["What does reluctance represent?","Opposition to magnetic flux in the model","Electrical voltage on the plot","A physical break in every material","Reluctance describes how strongly the modeled path opposes flux."],
      ["What is flux at drive 1 and reluctance 2?","0.5 pu","2 pu","1 pu","The model uses flux = drive ÷ reluctance, so 1 ÷ 2 = 0.5."],
      ["What does raising reluctance do to the slope?","Makes it shallower","Makes it steeper","Leaves it unchanged","The graph slope is the reciprocal of reluctance."],
      ["What happens at zero drive in this ideal model?","Zero flux","Maximum flux","Flux equal to reluctance","The numerator is zero in the stated relation."],
      ["Which behavior is omitted?","Saturation","The idea of a flux path","The relationship between drive and flux","The model assumes a fixed reluctance, so it omits nonlinear saturation."],
    ]),
  },
]
