import { slider, select, type Course } from './types'
import { questions } from './questions'
import { Faraday, Lenz, Flux } from './block28'

export const block28: Course[] = [
  {
    id: "faradays-law", title: "Faraday’s law", category: 'magnetism',
    objectives: ["Relate induced response to the slope of flux rather than its instantaneous value.","Predict how amplitude and frequency affect the response peak."],
    concept: "Faraday’s law relates induced emf to the negative rate of change of flux linkage. Hold the coil factor at one in the model and prescribe Φ(t) = A cos(2πft). Its negative derivative is 2πfA sin(2πft). The plots show both at the same time.",
    application: "For A = 0.6 and f = 0.5 cycles per relative time unit, the response peak is 2π × 0.5 × 0.6, about 1.885 in normalized units.",
    example: "Comparing synchronized graphs makes it easier to distinguish a high flux value from a high rate of change.",
    investigation: "Predict what happens to the response peak when f increases at fixed A. Change the waveform and play both cursors. Pause near a flux peak and explain why the response there is close to zero.",
    reference: { title: "OpenStax · Faraday’s law", url: "https://openstax.org/books/university-physics-volume-2/pages/13-1-faradays-law" },
    activity: { id: "faradays-law-lab", mode: 'VIS', controls: [slider('Flux amplitude','pu',0.2,1,0.6,0.2), slider('Wave frequency','cycles per unit',0.25,0.75,0.5,0.25)], View: Faraday, timed: true },
    questions: questions([
      ["Which quantity sets the induced response?","The negative rate of change of flux","The instantaneous flux alone","The horizontal axis label","Faraday’s law relates induced emf to a time derivative."],
      ["What happens at the top of the cosine flux curve?","Its slope and response are zero","Its response is always at the maximum","Its frequency vanishes","A smooth peak has zero instantaneous slope."],
      ["What does doubling frequency do to peak response at fixed amplitude?","Doubles it","Halves it","Leaves it unchanged","The response amplitude is proportional to frequency."],
      ["What does the minus sign do in the relationship?","Gives response the opposite sign to the flux slope","Removes the time variable","Makes every output positive","A positive slope corresponds to a negative response in the chosen reference."],
      ["Why use one cursor time for both plots?","To compare the slope and response at the same instant","To force peaks to align","To erase the difference between the traces","The derivative relationship compares quantities evaluated at the same time."],
    ]),
  },
  {
    id: "lenzs-law", title: "Lenz’s law", category: 'magnetism',
    objectives: ["Determine the sign of a change in directed flux.","Predict the opposing induced response for growing or shrinking flux."],
    concept: "Lenz’s law gives the direction of an induced effect. The effect opposes the change in magnetic flux. If outward flux grows, the induced contribution is inward. If outward flux shrinks, the induced contribution is outward. Stating the change and the reference direction matters.",
    application: "With outward as positive, outward flux falling from +4 to +2 changes by −2. The induced contribution points outward in this comparison.",
    example: "The arrow comparison teaches why knowing the field direction alone is insufficient when predicting an induced response.",
    investigation: "Predict the response for shrinking outward flux. Switch between growth and shrinkage and compare the arrows. Explain why two cases with the same original field can have opposite responses.",
    reference: { title: "OpenStax · Lenz’s law", url: "https://openstax.org/books/university-physics-volume-2/pages/13-2-lenzs-law" },
    activity: { id: "lenzs-law-lab", mode: 'VIS', controls: [select('Flux-change case',['Outward flux grows','Inward flux grows','Outward flux shrinks','Inward flux shrinks'])], View: Lenz, timed: false },
    questions: questions([
      ["What does the induced effect oppose?","Change in flux","Flux in every case regardless of change","The coil’s orientation alone","The sign depends on whether and how the flux changes."],
      ["If outward flux grows, which way is the response?","Inward","Outward","Neither direction","An inward induced contribution opposes the outward increase."],
      ["If outward flux shrinks, which way is the response?","Outward","Inward","Always zero","An outward contribution opposes the decrease."],
      ["With outward positive, what is the change from +4 to +2?","−2","+2","+6","Change equals final minus initial, or 2 minus 4."],
      ["Why state a reference direction?","So the change and response signs have a shared meaning","Because signs do not matter","To choose the magnet’s real orientation","The reference makes inward and outward signs consistent across the comparison."],
    ]),
  },
  {
    id: "magnetic-flux", title: "Magnetic flux", category: 'magnetism',
    objectives: ["Distinguish the surface normal from the surface itself.","Relate projection and sign to a normalized flux calculation."],
    concept: "For a uniform field B and a flat area A, flux is BA cos θ, where θ is measured between the field and the chosen normal to the surface. The displayed projected area is A times the absolute value of cos θ. A negative sign means field and normal have opposing components.",
    application: "With A = 1 and B = 1, θ = 60° gives +0.5 pu flux. At 120°, the projected magnitude is still 0.5 and the signed flux is −0.5 pu.",
    example: "The projection view shows why the same surface can intercept different amounts of field as its orientation changes.",
    investigation: "Predict the flux when the normal is perpendicular to the field. Rotate the surface through 90° and compare the projection and signed readout. Explain why the sign can change while the projected magnitude grows again.",
    reference: { title: "OpenStax · Faraday’s law", url: "https://openstax.org/books/university-physics-volume-2/pages/13-1-faradays-law" },
    activity: { id: "magnetic-flux-lab", mode: '3D', controls: [slider('Surface-normal angle','°',0,180,30,15), slider('Field magnitude','pu',0.5,1,1,0.25)], View: Flux, timed: false },
    questions: questions([
      ["Which directions define θ in BA cos θ?","Field and chosen surface normal","Field and either edge","Two camera axes","Flux uses the angle from the normal to the field."],
      ["What is flux at θ = 90° in this model?","Zero","Maximum positive","Maximum negative","The field has no component through the surface when the normal is perpendicular."],
      ["At θ = 180° with B = A = 1, what is signed flux?","−1","0","+1","The cosine is negative one when the normal faces opposite the field."],
      ["What projected area magnitude does 60° give for area one?","0.5","1","Zero","Use the absolute value of cos 60°."],
      ["Can opposite flux signs have the same projected area magnitude?","Yes","No, magnitude carries a sign","Only if the field is zero","Projection is a magnitude. Signed flux also records orientation relative to the normal."],
    ]),
  },
]
