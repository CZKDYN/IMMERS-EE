import { slider, select, type Course } from './types'
import { questions } from './questions'
import { ElectricField, MagneticField, Induction } from './block27'

export const block27: Course[] = [
  {
    id: "electric-fields", title: "Electric fields", category: 'magnetism',
    objectives: ["Recognize the direction of electric field around a point source.","Explain the relative strength at different test-marker distances."],
    concept: "An electric field describes force per unit positive test charge. For an isolated point source in this ideal model, the direction is radial. It points away from a positive source and toward a negative source. We use normalized strength 1/r² for a fixed source magnitude. The arrow is visually compressed to fit the scene.",
    application: "At normalized r = 1, strength is 1. At r = 0.5, it is 4. Reversing source sign reverses direction at the same position without changing magnitude.",
    example: "A field map lets students compare the effect of position without needing an actual test particle.",
    investigation: "Predict whether halving the distance doubles or quadruples strength. Rotate the view, move the test marker and reverse the source sign. Explain which changes affect magnitude and which affect direction.",
    reference: { title: "OpenStax · Electric field", url: "https://openstax.org/books/university-physics-volume-2/pages/5-4-electric-field" },
    activity: { id: "electric-fields-lab", mode: '3D', controls: [slider('Normalized distance','',0.5,1.4,0.8,0.1), slider('Marker bearing','°',0,315,45,45), select('Source sign',['Positive source','Negative source'])], View: ElectricField, timed: false },
    questions: questions([
      ["What defines field direction?","Force direction on a positive test charge","Force on an arbitrary negative charge","Motion of the source","The conventional definition uses a positive test charge."],
      ["Where does the field point near a negative source?","Toward the source","Away from the source","Always upward","A positive test charge is attracted toward a negative source."],
      ["How does halving distance affect strength in this model?","Four times the strength","Twice the strength","Half the strength","The model uses an inverse square, and 1/(0.5²) = 4."],
      ["What happens to magnitude if only the sign reverses?","It stays the same","It becomes zero","It doubles","Magnitude depends on the absolute source charge and distance."],
      ["Why rotate the scene?","To inspect the radial relationship from another view","To change the actual field","To add a second source","The camera shows the same geometry from a different position."],
    ]),
  },
  {
    id: "magnetic-fields", title: "Magnetic fields", category: 'magnetism',
    objectives: ["Identify the two pole regions.","Read the direction of the exterior field on a conceptual sketch."],
    concept: "A magnetic field is a vector field. Around the displayed bar magnet, exterior field directions go from north toward south. Field lines summarize local directions. They are visual guides and continue through the magnet in a complete field picture. This scene shows exterior curves with selectable display density and arrows.",
    application: "A dense overlay draws extra guide curves around the same conceptual magnet. Changing the drawing density in this viewer does not change the modeled magnet.",
    example: "Field-line overlays help visualize direction in regions that do not contain visible material.",
    investigation: "Predict which end the exterior arrows leave. Rotate the magnet, select both pole regions and compare overlay modes. Explain what changed in the drawing and what the arrows mean.",
    reference: { title: "OpenStax · Magnetic fields and lines", url: "https://openstax.org/books/university-physics-volume-2/pages/11-2-magnetic-fields-and-lines" },
    activity: { id: "magnetic-fields-lab", mode: '3D', controls: [select('Curve density',['Sparse overlay','Dense overlay']), select('Direction indicators',['Hidden','Show exterior arrows'],1)], View: MagneticField, timed: false },
    questions: questions([
      ["Where do exterior arrows leave the bar magnet?","North pole","South pole","Its support","Exterior field direction runs outward from north."],
      ["Where do exterior arrows enter?","South pole","North pole","Every support point","The exterior path points toward south."],
      ["What does adding guide curves do in this viewer?","Changes the overlay only","Makes the magnet physically stronger","Swaps the poles","The density control changes how many curves are drawn."],
      ["What does a tangent to a field line represent?","Local field direction","A physical cord","The magnet’s velocity","A line follows the local field direction."],
      ["Why view the magnet from different angles?","To see that the pattern extends through space","To reverse field direction","To remove the south pole","A 3D view shows curves in several planes around the same magnet."],
    ]),
  },
  {
    id: "electromagnetic-induction", title: "Electromagnetic induction", category: 'magnetism',
    objectives: ["Relate relative motion to changing normalized flux.","Connect a plot of induced response to the motion of the magnet."],
    concept: "Electromagnetic induction occurs when magnetic flux through a loop changes. In this model the magnet follows a smooth repeating motion next to a fixed conceptual coil. We prescribe flux as 1 + 0.5A cos(2πt/3) to illustrate the trend, rather than solving an actual field. The response is its negative time derivative.",
    application: "At a turning point the cosine reaches an extreme, so the flux slope and response are both zero. One quarter-cycle later the illustrated response is at an extreme.",
    example: "A synchronized trace shows why induced response depends on rate of change, even at positions where the flux is large.",
    investigation: "Predict where the response will be zero. Select the magnet and coil, start playback and change motion amplitude. Follow the trace cursor and explain how its extremes relate to relative motion.",
    reference: { title: "OpenStax · Faraday’s law", url: "https://openstax.org/books/university-physics-volume-2/pages/13-1-faradays-law" },
    activity: { id: "electromagnetic-induction-lab", mode: '3D', controls: [slider('Relative motion amplitude','pu',0.2,1,0.5,0.1)], View: Induction, timed: true },
    questions: questions([
      ["What causes an induced response in the model?","Changing magnetic flux","A fixed label on the coil","The camera angle","The response is tied to the rate of change of flux."],
      ["What happens at a turning point here?","Instantaneous response is zero","Response must be at its positive peak","The coil moves faster","At a turning point the prescribed flux has a zero slope."],
      ["What does the plot cursor follow?","The same time as the motion","A different independent clock","The number of quiz answers","The cursor and geometry share the same playback time."],
      ["What does greater motion amplitude do in this toy model?","Increases the response magnitude","Changes the coil label only","Makes flux constant","The same-period flux varies over a larger range, increasing its derivative magnitude."],
      ["What does a negative response mean?","Opposite sign in the chosen reference","Absence of induction","Physical color of the coil","The sign indicates the modeled direction relative to a fixed reference."],
    ]),
  },
]
