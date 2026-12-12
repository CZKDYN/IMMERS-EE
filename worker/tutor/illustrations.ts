import type { TutorLanguage } from '../../src/tutor/contracts.ts'

// Conceptual examples for the exact, fingerprinted operating-principle passage.
// These are hypothetical comparisons, never a report of live instrument values.
export const illustrations: Record<string, Record<TutorLanguage, string>> = {
  'lesson:induction-motor:0': {
    en: 'Picture the rotating field pulling ahead of the rotor. That speed difference induces the current that helps produce torque.',
    fil: 'Isipin mong nauuna ang ikot ng field sa rotor. Dahil sa agwat ng bilis, nagkakaroon ng kuryente sa rotor na tumutulong lumikha ng torque.',
    taglish: 'Imagine na mas mabilis ang rotating field kaysa sa rotor. Dahil sa speed gap, may induced current na tumutulong gumawa ng torque.',
  },
  'lesson:single-phase-induction-motor:0': {
    en: 'Imagine two equally strong twists in opposite directions. At rest, the symmetric rotor gets no net starting torque from this single winding.',
    fil: 'Isipin ang dalawang magkasalungat na pihit na magkasimlakas. Sa modelong iisa ang winding, walang netong panimulang torque sa nakahintong simetrikong rotor.',
    taglish: 'Parang dalawang equal na pihit sa magkasalungat na direction. Sa standstill, zero ang net torque sa symmetric rotor ng single-winding model.',
  },
  'lesson:dc-motor:0': {
    en: 'Follow one loop through half a turn. The split ring swaps the current direction so the next push keeps turning the loop the same way.',
    fil: 'Sundan ang kawad sa kalahating ikot. Binabaligtad ng singsing ang daloy ng kuryente kaya patuloy ang pagtulak sa parehong direksiyon ng ikot.',
    taglish: 'Sundan ang loop sa isang half-turn. Nagre-reverse ang current sa split ring kaya same direction pa rin ang ikot na dulot ng torque.',
  },
  'lesson:synchronous-motor:0': {
    en: 'Imagine two marks going around at the same speed, one slightly behind. That gap is an angle, even though the rotor and field have the same speed.',
    fil: 'Isipin ang dalawang tandang magkasimbilis umikot pero magkaiba ang puwesto. Ang pagkahuli ng rotor sa field ay nasusukat sa anggulo.',
    taglish: 'Parang dalawang mark na sabay umiikot pero may pagitan. Angular lag ang pagitan kahit pareho ang speed ng rotor at field.',
  },
  'lesson:electrical-generator:0': {
    en: 'Watch the loop at the instant its flux linkage peaks. The linkage is momentarily changing at zero rate, so the induced voltage is zero then.',
    fil: 'Kapag nasa rurok ang flux linkage ng umiikot na kawad, saglit na sero ang bilis ng pagbabago nito. Sero rin ang boltahe sa sandaling iyon.',
    taglish: 'Sa peak ng flux linkage, saglit na zero ang rate of change nito. Kaya zero rin ang induced voltage sa instant na iyon.',
  },
  'lesson:alternator:0': {
    en: 'Compare the three open-circuit waves in the balanced model. Their peaks occur at different times, but at any instant their voltages add to zero.',
    fil: 'Ihambing ang tatlong alon sa balanseng modelong bukas ang sirkito. Magkakaiba ang oras ng mga tuktok pero sero ang kabuuang boltahe sa bawat sandali.',
    taglish: 'Sa balanced open-circuit model, hindi sabay ang peaks ng tatlong wave. Pero sa bawat instant, zero ang sum ng phase voltages.',
  },
  'lesson:single-phase-transformer:0': {
    en: 'Picture an ideal transformer with more turns on the secondary. The same changing flux links more turns there, so the secondary voltage is higher.',
    fil: 'Kung mas maraming liko ang sekundarya sa ideal na transformer, mas maraming liko ang sakop doon ng parehong nagbabagong flux. Mas mataas ang boltahe sa sekundarya.',
    taglish: 'Kung mas maraming turns ang secondary kaysa primary sa ideal transformer, mas mataas ang secondary voltage dahil pareho ang flux na naka-link sa kanila.',
  },
  'lesson:three-phase-transformer:0': {
    en: 'Follow one limb of the core. Its input and output windings share a limb, and the other limbs provide magnetic return paths in the balanced model.',
    fil: 'Sundan ang isang sanga ng core. Naroon ang dalawang pangkat ng winding at sa ibang mga sanga nakababalik ang flux sa balanseng modelo.',
    taglish: 'Tingnan ang isang core limb. Nandoon ang input at output windings at shared ang magnetic return paths sa balanced model.',
  },
  'lesson:introduction-to-power-systems:0': {
    en: 'Trace a path from a distant generator to a nearby load. Transmission carries energy between areas and distribution delivers it locally.',
    fil: 'Sundan ang enerhiya mula sa malayong generator hanggang sa gumagamit. Dumaraan ito sa transmission patungo sa lugar at sa distribution patungo sa mga lokal na gumagamit.',
    taglish: 'Mula sa malayong generator, transmission ang nagdadala ng energy sa ibang area. Distribution naman ang naghahatid sa local loads.',
  },
  'lesson:power-generation:0': {
    en: 'Compare wind and sunlight. Wind can spin a generator shaft, while a photovoltaic cell uses light to create mobile charge carriers.',
    fil: 'Ihambing ang hangin at sikat ng araw. Napapaikot ng hangin ang baras ng generator, samantalang lumilikha ang liwanag ng mga tagapagdala ng karga sa solar cell.',
    taglish: 'Sa wind generation, umiikot ang generator shaft. Sa solar cell, light ang lumilikha ng mobile charge carriers.',
  },
  'lesson:electrical-transmission:0': {
    en: 'Compare two currents in the same line at fixed resistance. Doubling the current makes the heating loss four times as large because loss follows current squared.',
    fil: 'Kung hindi nagbabago ang resistansiya ng linya, apat na ulit ang power na nagiging init kapag dinoble ang kuryente. Parisukat ng kuryente ang batayan ng pagkawala.',
    taglish: 'Sa parehong line resistance, kapag doble ang current, four times ang heating loss dahil current squared ang factor.',
  },
  'lesson:electrical-distribution:0': {
    en: 'Imagine one supply feeding several branches. In the steady, lossless model, adding every branch’s power gives the supply power.',
    fil: 'Isipin ang isang suplay na nahahati sa mga sangay. Sa matatag na daloy na walang pagkawala, makukuha ang power ng suplay sa pagdaragdag ng power ng bawat sangay.',
    taglish: 'Isipin ang supply na may ilang branch. Sa steady, lossless model, kunin ang sum ng branch powers para makita ang supply power.',
  },
  'lesson:electrical-substations:0': {
    en: 'Trace two paths into a collection point. That point joins paths, while a transformer in the same substation can change the voltage level.',
    fil: 'Sundan ang dalawang linya hanggang sa dugtungan. Doon sila nagtatagpo, samantalang ang transformer sa substation ang maaaring magbago ng antas ng boltahe.',
    taglish: 'Sa collection point nagtatagpo ang mga path. Ang transformer sa substation naman ang puwedeng magbago ng voltage level.',
  },
  'lesson:transmission-towers-and-insulators:0': {
    en: 'Think about the weight of the line. The insulating support can carry force to the tower while resisting charge transfer to the frame.',
    fil: 'Isipin ang bigat ng linya. Naipapasa ng insulator ang puwersa sa tore habang hinahadlangan nito ang paglipat ng karga sa balangkas.',
    taglish: 'Kahit dala ng insulator ang mechanical load ng line, hinahadlangan pa rin nito ang charge transfer papunta sa tower.',
  },
  'lesson:distribution-transformers:0': {
    en: 'Compare the two winding groups in the ideal model. Voltage can change while the power entering and leaving stays equal.',
    fil: 'Ihambing ang dalawang winding sa ideal na modelo. Maaaring magkaiba ang boltahe kahit magkapantay ang pumapasok at lumalabas na power.',
    taglish: 'Sa ideal model, magkaiba ang voltage level sa dalawang winding pero equal ang input at output power.',
  },
  'lesson:introduction-to-power-quality:0': {
    en: 'Compare a brief dip with an interruption. In the dip the wave shrinks temporarily. In the interruption it briefly disappears.',
    fil: 'Ihambing ang pansamantalang pagbaba sa saglit na pagkaputol. Sa pagbaba, lumiit ang alon. Sa pagkaputol, saglit itong nawala.',
    taglish: 'Sa dip, pansamantalang lumiit ang amplitude ng wave. Sa interruption, saglit na nawala ang wave.',
  },
  'lesson:fundamentals-of-electrical-protection:0': {
    en: 'Trace the interrupted path in the diagram. If it belongs to one branch, other branches can still receive power.',
    fil: 'Sundan ang naputol na daanan sa larawan. Kapag sa iisang sangay lamang iyon, maaari pa ring may suplay ang ibang sangay.',
    taglish: 'Kung isang branch lang ang naputol sa diagram, puwedeng may supply pa ang ibang branches.',
  },
  'lesson:circuit-breakers:0': {
    en: 'Compare the touching contacts with the separated pair. In the ideal model the gap breaks the current path.',
    fil: 'Ihambing ang magkadikit at magkahiwalay na contact. Sa ideal na modelo, pinuputol ng puwang ang daanan ng kuryente.',
    taglish: 'Kapag magkadikit ang contacts, tuloy ang current path. Sa ideal model, napuputol ang path kapag may gap.',
  },
  'lesson:fuses:0': {
    en: 'Look at the two ends of the virtual fuse. The intact element joins them. Once a gap forms, the path is broken.',
    fil: 'Tingnan ang dalawang dulo ng piyus sa modelo. Pinagdurugtong sila ng buong elemento. Kapag may puwang na, putol ang daanan.',
    taglish: 'Sa virtual fuse, connected ang magkabilang dulo habang buo ang element. Kapag may gap na, putol na ang path.',
  },
  'lesson:protective-relays:0': {
    en: 'Imagine the relay recognizes a signal and requests a response. That request is a message. Physically interrupting current is a separate action.',
    fil: 'Isipin na may nakilalang hudyat ang relay at humiling ito ng tugon. Magkaiba ang kahilingang iyon at ang aktuwal na pagputol ng sirkito.',
    taglish: 'Kapag may na-detect na condition, puwedeng magpadala ng request ang relay. Hiwalay na action ang physical interruption ng current.',
  },
  'lesson:surge-protection-devices:0': {
    en: 'Compare the pulses on the same sine wave. The smaller pulse illustrates a limited transient overvoltage without specifying a device rating.',
    fil: 'Ihambing ang mga pulso sa parehong alon. Ipinapakita ng mas maliit na pulso ang paglimita sa panandaliang pagtaas ng boltahe.',
    taglish: 'Sa parehong sine wave, mas maliit ang isang pulse. Iyon ang illustration ng limited overvoltage sa model.',
  },
  'lesson:grounding-and-bonding-concepts:0': {
    en: 'Picture two conductive cases. Their continuity illustrates bonding. A connection to the earth reference illustrates grounding.',
    fil: 'Isipin ang dalawang konduktibong kaha. Ang tuloy-tuloy na ugnayan nila ang halimbawa ng bonding. Ang ugnayan sa lupa ang halimbawa ng grounding.',
    taglish: 'Sa dalawang conductive case, bonding ang continuity sa pagitan nila. Grounding ang connection sa earth reference.',
  },
  'lesson:overcurrent-and-fault-concepts:0': {
    en: 'Imagine demand rising along the intended path. That can be an overload. A new unintended path is an example of a fault.',
    fil: 'Maaaring magkaroon ng overload kapag tumaas ang pangangailangan kahit karaniwang daanan pa rin ang gamit. Halimbawa ng fault ang paglitaw ng di-inaasahang daanan.',
    taglish: 'Puwedeng overload kahit intended path pa rin ang gamit. Kapag may bagong unintended path, halimbawa iyon ng fault.',
  },
  'lesson:protection-coordination-fundamentals:0': {
    en: 'Watch the unaffected branch in both diagrams. It keeps its supply in the selective case but loses it when the shared path is interrupted.',
    fil: 'Tingnan ang sangay na walang problema. May suplay pa ito sa mapiling pagputol ngunit nawawalan din kapag sa pinagsasaluhang daan ang putol.',
    taglish: 'Tingnan ang healthy branch. May supply pa sa selective case pero nawawalan din kapag shared path ang naputol.',
  },
  'lesson:solar-photovoltaic-systems:0': {
    en: 'Follow light through the front layer of the panel. It reaches the cells, which turn part of that energy into electrical energy.',
    fil: 'Sundan ang liwanag sa harapang sapin ng panel. Pagdating nito sa mga selula, nagiging elektrikal na enerhiya ang bahagi ng enerhiya nito.',
    taglish: 'Dumadaan ang light sa front layer ng panel. Sa PV cells nagiging electrical energy ang bahagi ng light energy.',
  },
  'lesson:solar-cell-operating-principles:0': {
    en: 'Imagine an absorbed photon freeing an electron and leaving a hole. The built-in field helps move the two carriers apart.',
    fil: 'Kapag nakapagpalaya ng electron ang enerhiya ng photon, may naiiwang butas. Tumutulong ang likas na electric field na paghiwalayin ang dalawang tagapagdala ng karga.',
    taglish: 'Kapag nagbigay ng sapat na energy ang photon, may electron at hole na nabubuo bilang pair. Ang built-in field ang tumutulong maghiwalay sa kanila.',
  },
  'lesson:wind-energy-systems:0': {
    en: 'Imagine doubling the wind speed while density, swept area and efficiency stay fixed. The model gives eight times the power because it cubes the speed.',
    fil: 'Kung doble ang bilis ng hangin at hindi nagbabago ang densidad, sakop na lugar at kahusayan, walong ulit ang power sa modelo.',
    taglish: 'Kapag doble ang wind speed at fixed ang density, swept area at efficiency, eight times ang model power dahil naka-cube ang speed.',
  },
  'lesson:hydroelectric-energy:0': {
    en: 'Trace the energy from the moving water. It turns the runner, the shaft carries the rotation and the generator produces electrical output.',
    fil: 'Sundan ang enerhiya ng tubig. Pinaikot nito ang turbina, ipinasa ng baras ang pag-ikot at lumikha ng kuryente ang generator.',
    taglish: 'Pinapaikot ng water ang turbine runner. Ipinapasa ng shaft ang mechanical energy sa generator para makagawa ng electrical output.',
  },
  'lesson:geothermal-energy:0': {
    en: 'Consider two uses of underground heat. Direct heating uses it as heat. Generating electricity also requires mechanical input to a generator in this model.',
    fil: 'Maaaring gamitin nang tuwiran ang init mula sa ilalim ng lupa. Sa paglikha ng kuryente, kailangan din ng mekanikal na enerhiya para sa generator.',
    taglish: 'Sa direct heating, init mismo ang gamit. Sa electricity generation, kailangan pa ng mechanical input sa generator.',
  },
  'lesson:battery-energy-storage-concepts:0': {
    en: 'Watch the fill level in the replay. It rises when more energy enters than leaves and falls when the balance reverses.',
    fil: 'Tingnan ang antas sa larawan. Tumataas ito kapag mas malaki ang pumapasok na enerhiya kaysa sa lumalabas at bumababa kapag kabaligtaran ang nangyari.',
    taglish: 'Sa replay, tataas ang level kapag positive ang net energy balance. Bababa naman kapag negative.',
  },
  'lesson:renewable-energy-conversion:0': {
    en: 'Compare a wind rotor with direct geothermal heating. One uses motion to help generate electricity. The other transfers heat directly.',
    fil: 'Ihambing ang rotor ng turbina sa tuwirang paggamit ng init mula sa lupa. Ginagamit ang pag-ikot sa paglikha ng kuryente, samantalang init mismo ang inililipat sa ikalawa.',
    taglish: 'Sa wind generation, ginagamit ang rotor motion para sa electricity. Sa direct geothermal heating, heat mismo ang inililipat.',
  },
  'lesson:introduction-to-inverters:0': {
    en: 'Compare the two traces. The DC input stays positive while the ideal AC output swings above and below zero.',
    fil: 'Ihambing ang dalawang guhit. Nananatiling positibo ang DC sa pasukan habang salit-salitang positibo at negatibo ang AC sa labasan.',
    taglish: 'Sa graph, positive at constant ang DC input. Ang ideal AC output naman ay pataas at pababa sa magkabilang panig ng zero.',
  },
  'lesson:electrical-measurement-fundamentals:0': {
    en: 'Imagine two equally long bars for voltage and current. Their scales and units differ, so matching lengths do not make them the same quantity.',
    fil: 'Isipin ang magkasinhabang bar para sa boltahe at kuryente. Magkaiba ang kanilang iskala at yunit kaya magkaiba pa rin ang sinusukat.',
    taglish: 'Kahit pareho ang haba ng voltage at current bars, magkaiba ang scales at units nila. Magkaibang quantity pa rin ang readings.',
  },
  'lesson:voltmeter:0': {
    en: 'A reading of one volt means a difference of one joule of energy per coulomb of charge.',
    fil: 'Ang sukat na isang volt ay nangangahulugan ng isang joule na pagkakaiba ng enerhiya sa bawat coulomb ng karga.',
    taglish: 'Kapag one volt ang reading, may one joule na energy difference per coulomb ng charge.',
  },
  'lesson:ammeter:0': {
    en: 'Imagine one coulomb of charge passing each second. That is a current of one ampere.',
    fil: 'Kung isang coulomb ng karga ang dumaraan bawat segundo, isang ampere ang kuryenteng dumadaloy.',
    taglish: 'Kapag one coulomb ng charge ang dumadaan bawat second, one ampere ang current.',
  },
  'lesson:ohmmeter:0': {
    en: 'Imagine doubling both the voltage and the nonzero current of an ideal linear element. Their ratio stays the same, so the resistance stays the same.',
    fil: 'Sa ideal na linear na elemento, kung dinoble ang boltahe at ang di-serong kuryente, pareho pa rin ang ratio nila. Hindi nagbago ang resistansiya.',
    taglish: 'Kung parehong dumoble ang voltage at nonzero current ng ideal linear element, same pa rin ang ratio nila. Kaya unchanged ang resistance.',
  },
  'lesson:digital-multimeter:0': {
    en: 'Imagine the same digits with different units. With V they describe voltage. With Ω they describe resistance.',
    fil: 'Isipin ang parehong bilang sa dalawang sukat. Boltahe ang tinutukoy kapag V ang yunit at resistansiya kapag Ω.',
    taglish: 'Kahit same ang digits, voltage ang reading kapag V ang unit at resistance kapag Ω.',
  },
  'lesson:oscilloscope:0': {
    en: 'Compare two traces over the same time window. The one with more complete cycles has the higher frequency.',
    fil: 'Ihambing ang dalawang alon sa parehong tagal ng oras. Mas mataas ang dalas ng alon na mas maraming buong siklo.',
    taglish: 'Sa parehong time window, mas mataas ang frequency ng trace na mas maraming complete cycles.',
  },
  'lesson:wattmeter:0': {
    en: 'Imagine sinusoidal voltage and current in phase. The cosine factor is one, so real power equals the product of the RMS values.',
    fil: 'Kapag magkasabay ang phase ng sinusoidal na boltahe at kuryente, isa ang cosine ng pagitan nila. Ang aktibong power ay produkto ng dalawang halagang RMS.',
    taglish: 'Kapag in phase ang sinusoidal voltage at current, one ang cosine factor. Kaya ang real power ay ang product ng RMS values.',
  },
  'lesson:measurement-accuracy-and-uncertainty:0': {
    en: 'Imagine readings that cluster tightly above the reference. They repeat well but share an offset, so they can still be inaccurate.',
    fil: 'Isipin ang magkakalapit na sukat na mas mataas lahat sa batayan. Magkakatulad ang mga ito pero maaari pa ring malayo sa tamang halaga.',
    taglish: 'Kahit dikit-dikit ang readings, puwedeng lahat mataas sa reference. Repeatable sila pero may offset kaya puwede pa ring mababa ang accuracy.',
  },
}
