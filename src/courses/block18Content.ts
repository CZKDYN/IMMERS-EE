import { select, slider, type Course } from './types'
import { questions } from './questions'
import { lazyActivity } from './lazyActivity'

const loadLab = () => import('./block18')
const SolarPanel = lazyActivity(loadLab, 'SolarPanel')
const SolarCell = lazyActivity(loadLab, 'SolarCell')
const Wind = lazyActivity(loadLab, 'Wind')

export const block18: Course[] = [
  {
    id: "solar-photovoltaic-systems", title: "Solar photovoltaic systems", category: 'renewables',
    objectives: ["Identify the protective, active and backing layers of a panel.","Explain how light changes the modeled array output."],
    concept: "A photovoltaic panel contains a repeating set of cells. Light reaches the cells through a protective front layer. The cells convert a portion of incident energy into electrical energy, while the backing supports the assembly. The lab holds area, temperature and relative conversion efficiency fixed.",
    application: "At 0.4 pu sunlight the toy model gives 0.4 pu relative output. Doubling light to 0.8 pu doubles this modeled output under fixed conditions.",
    example: "A panel model distinguishes the cell array responsible for conversion from layers that help it retain its shape and admit light.",
    investigation: "Predict what happens to the output bar when light doubles. Choose Exploded layers to inspect the glass, cells and backing. Change the light slider during playback. Explain the role of fixed conditions in the observed trend.",
    reference: { title: "U.S. Department of Energy · Solar photovoltaic cell basics", url: "https://www.energy.gov/eere/solar/solar-photovoltaic-cell-basics" },
    activity: { id: "solar-photovoltaic-systems-lab", mode: '3D', controls: [slider('Relative light','pu',0,1,0.4,0.1), select('Panel view', ['Assembled', 'Exploded layers', 'Cutaway'])], View: SolarPanel, timed: true },
    questions: questions([
      ["Where does the conversion take place?","In the cell array","In the backing alone","In the output bar","Solar cells convert absorbed light into electrical output."],
      ["What does the front layer do in the model?","Lets light through and covers the array","Generates shaft motion","Blocks all light","It represents a protective surface that admits light."],
      ["At 0.8 pu light, what is the modeled output?","0.8 pu","0.4 pu","1.6 pu","The fixed-condition activity uses a linear normalized response."],
      ["What is held fixed in the simple comparison?","Conversion efficiency","Light level","Displayed output","The comparison changes light while other model factors remain fixed."],
      ["What does pu indicate?","A quantity relative to a reference","A measured device rating","A type of photovoltaic material","Per-unit values compare a quantity with a chosen reference."],
    ]),
  },
  {
    id: "solar-cell-operating-principles", title: "Solar cell operating principles", category: 'renewables',
    objectives: ["Distinguish incident photons from mobile carriers.","Connect carrier separation to electrical output."],
    concept: "Absorbed photons can give electrons enough energy to leave holes behind. In a photovoltaic cell, a built-in electric field helps separate the resulting charge carriers. Collection structures provide a path for some of those carriers. The positions and speed of the markers are illustrative. The normalized output assumes fixed conditions.",
    application: "With a conceptual input of 0.5 pu, the illustrative output is 0.5 pu. Zero incident light gives zero light-driven output in this model.",
    example: "The layer view helps students distinguish absorption, separation and collection as parts of the conversion process.",
    investigation: "Predict where teal markers will appear. Select the active and collection layers, change light and press Play. Explain why the marker colors represent different roles in the energy conversion.",
    reference: { title: "U.S. Department of Energy · Solar photovoltaic cell basics", url: "https://www.energy.gov/eere/solar/solar-photovoltaic-cell-basics" },
    activity: { id: "solar-cell-operating-principles-lab", mode: '3D', controls: [slider('Incident light','pu',0,1,0.5,0.1)], View: SolarCell, timed: true },
    questions: questions([
      ["What supplies the energy to excite carriers?","Absorbed photons","The backing plate","The chart cursor","Absorbed light can transfer energy to charges in the active material."],
      ["What helps separate carriers?","The built-in electric field","Only the front glass","Rotation","A field moves opposite charges in opposite directions."],
      ["What are electrons and holes in this example?","Mobile charge carriers","Two colors of light","Types of enclosure","They represent electronic charge transport in the semiconductor."],
      ["What is the ideal light-driven output at zero light?","Zero","Half the maximum","The full reference","There is no incident light to drive the modeled conversion."],
      ["What do marker colors distinguish?","Photons and carrier motion","Exact speeds","The physical size of an electron","The colors identify roles in the simulation rather than calibrated particle properties."],
    ]),
  },
  {
    id: "wind-energy-systems", title: "Wind energy systems", category: 'renewables',
    objectives: ["Trace energy from moving air through rotor motion.","Compare wind speed and relative available power in the ideal model."],
    concept: "Wind carries kinetic energy. Blades transfer some of it to the rotating shaft, and the conversion machinery turns part of that mechanical input into electricity. With fixed density, intercept area and efficiency, relative power follows the cube of wind speed in this academic comparison. Blade motion is an illustration and does not model a real speed controller.",
    application: "At 0.5 pu wind, the model reports 0.5³ = 0.125 pu of relative power. At 1 pu wind the reference output is 1 pu.",
    example: "The turbine model shows which parts capture the moving air’s energy and which part encloses the machinery.",
    investigation: "Predict whether doubling wind merely doubles modeled power. Select the blades and nacelle, change wind speed and start playback. Compare the output bar and explain the difference between illustrated blade speed and the calculated power.",
    reference: { title: "U.S. Department of Energy · How do wind turbines work?", url: "https://www.energy.gov/eere/wind/how-do-wind-turbines-work" },
    activity: { id: "wind-energy-systems-lab", mode: '3D', controls: [slider('Relative wind speed','pu',0,1,0.5,0.1)], View: Wind, timed: true },
    questions: questions([
      ["Which part first receives energy from moving air?","Blades","Tower base","The chart","The wind transfers energy to the blades, turning the rotor."],
      ["Where is the conversion machinery represented?","Nacelle","Bottom of the tower","The output scale","The nacelle encloses the conversion machinery in the model."],
      ["What is relative power at 0.5 pu wind for this model?","0.125 pu","0.5 pu","0.25 pu","Cube 0.5 to obtain 0.125."],
      ["What happens to modeled power when wind doubles within the modeled range?","It becomes eight times as large","It doubles","It becomes four times as large","The example uses a cubic speed relation."],
      ["Does blade animation specify a real turbine rotational speed?","No, the motion is qualitative","Yes, its rotation is a real setpoint","Yes, speed follows the output bar directly","Blade motion conveys rotation without modeling the controller or drivetrain."],
    ]),
  },
]
