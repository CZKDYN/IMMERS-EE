// Each sentence stands on the named lesson's locked operating-principle passage.
// A direct answer, a supporting explanation and a further detail for each language.
type Explanation = [string, string, string]
export const localizedPrinciples: Record<string, { fil: Explanation; taglish: Explanation }> = {
  'lesson:induction-motor:0': {
    fil: [
      'Lumilikha ng umiikot na magnetic field sa stator ang balanseng suplay na tatlong phase.',
      'Dahil magkaiba ang bilis ng field at rotor, may nalilikhang kuryente sa rotor na nakikipag-ugnayan sa field upang makabuo ng torque.',
      'Positibo ang slip kapag mas mabilis umikot ang field kaysa sa rotor.',
    ],
    taglish: [
      'Ang balanced three-phase supply ang bumubuo ng rotating field sa stator.',
      'Dahil magkaiba ang speed ng field at rotor, may induced current sa rotor na lumilikha ng torque kasama ng field.',
      'Positive ang slip kapag mas mabilis ang field kaysa sa rotor.',
    ],
  },
  'lesson:single-phase-induction-motor:0': {
    fil: [
      'Sa modelong may iisang winding sa stator, walang netong panimulang torque ang simetrikong rotor.',
      'Maaaring ilarawan ang pabago-bagong field bilang dalawang magkapantay na field na magkasalungat ang ikot.',
      'Habang nakahinto ang rotor, magkapantay at magkasalungat ang dalawang torque.',
    ],
    taglish: [
      'Sa single-winding model, zero ang net starting torque ng symmetric cage.',
      'Puwedeng hatiin ang pulsating field sa dalawang equal rotating field na magkasalungat ang ikot.',
      'Sa standstill, nagkakansela ang forward at backward torque.',
    ],
  },
  'lesson:dc-motor:0': {
    fil: [
      'Nakakaranas ng torque ang paikot na kawad na may kuryente sa magnetic field, maliban sa mga anggulong sero ang torque.',
      'Binabaligtad ng hati na singsing ang direksiyon ng kuryente tuwing kalahating ikot.',
      'Sa ideal na modelo, iisa ang direksiyon ng torque tuwing may halaga itong di-sero.',
    ],
    taglish: [
      'May torque sa current loop sa magnetic field maliban sa mga angle kung saan zero ito.',
      'Bawat half-turn, binabaligtad ng split ring ang current sa loop.',
      'Sa ideal model, iisa ang direction ng lahat ng nonzero torque.',
    ],
  },
  'lesson:synchronous-motor:0': {
    fil: [
      'Kasimbilis ng umiikot na field ng stator ang ikot ng magnetic axis ng rotor.',
      'Sa tuloy-tuloy na pagtakbo bilang motor, bahagyang nahuhuli sa anggulo ang rotor.',
      'Sa modelong may bilog na rotor at di-nagbabagong lakas ng mga field, sinusundan ng normalized torque ang sin δ.',
    ],
    taglish: [
      'Same speed ang rotor magnetic axis at ang rotating stator field.',
      'Sa steady motoring, may angular lag na δ ang rotor.',
      'Sa round-rotor model na fixed ang field strengths, proportional sa sin δ ang torque.',
    ],
  },
  'lesson:electrical-generator:0': {
    fil: [
      'Nagkakaroon ng boltahe habang nagbabago ang magnetic flux na nakaugnay sa umiikot na kawad.',
      'Ayon sa batas ni Faraday, ang boltahe ay katumbas ng negatibo ng bilis ng pagbabago ng flux linkage.',
      'Sa ideal na resistive load, magkapantay ang pumapasok na mekanikal na power at lumalabas na elektrikal na power.',
    ],
    taglish: [
      'Kapag umiikot ang loop sa magnetic field, nagbabago ang flux linkage kaya may induced voltage.',
      'Ayon sa Faraday’s law, e = −dλ/dt.',
      'Sa ideal resistive load, magkapantay ang mechanical input power at electrical output power.',
    ],
  },
  'lesson:alternator:0': {
    fil: [
      'Lumilikha ang umiikot na rotor ng tatlong boltahe na magkakaiba ang phase.',
      'May pagitan na 120 electrical degrees ang mga axis ng tatlong nakapirming winding.',
      'Sa balanseng modelong bukas ang sirkito, sero ang kabuuan ng tatlong boltahe sa bawat sandali.',
    ],
    taglish: [
      'Habang umiikot ang rotor, may tatlong induced voltage na magkakaiba ang phase.',
      'Ang stationary winding axes ay 120 electrical degrees apart.',
      'Sa balanced open-circuit model, zero ang instantaneous sum ng tatlong voltage.',
    ],
  },
  'lesson:single-phase-transformer:0': {
    fil: [
      'Ang nagbabagong flux sa core ang nagdudulot ng boltahe sa dalawang winding.',
      'Sa ideal na modelo, katumbas ng ratio ng bilang ng mga liko ang ratio ng mga boltahe.',
      'Pareho ang dalas ng dalawang boltahe.',
    ],
    taglish: [
      'Parehong may induced voltage ang dalawang winding dahil sa shared alternating flux sa core.',
      'Sa ideal model, equal ang voltage ratio at turns ratio.',
      'Pareho ang input at output frequency.',
    ],
  },
  'lesson:three-phase-transformer:0': {
    fil: [
      'Sa bawat isa sa tatlong sanga ng core, may winding para sa pagpasok at paglabas ng enerhiya.',
      'Sa balanseng modelo, pantay ang laki ng tatlong flux at 120 electrical degrees ang pagitan ng mga ito.',
      'Sero ang kabuuan ng tatlong balanseng sinusoidal na flux sa bawat sandali kaya nakikibahagi ang mga sanga sa daang pabalik ng flux.',
    ],
    taglish: [
      'May input at output winding group sa bawat isa sa tatlong core limb.',
      'Sa balanced model, equal ang flux amplitudes at 120 electrical degrees ang phase spacing.',
      'Zero ang instantaneous sum ng balanced sinusoidal fluxes kaya shared ang magnetic return paths.',
    ],
  },
  'lesson:introduction-to-power-systems:0': {
    fil: [
      'Iniuugnay ng sistema ng kuryente ang mga pinagmumulan ng elektrikal na enerhiya sa mga gumagamit nito.',
      'Dinadala ng transmission ang enerhiya sa ibang lugar at ipinamamahagi ito ng distribution sa mga lokal na gumagamit.',
      'Iisa lang ang landas sa larawan kahit maaaring marami ang daanan sa tunay na sistema.',
    ],
    taglish: [
      'Ang power system ang nag-uugnay sa generators at consumers.',
      'Transmission ang nagdadala ng bulk energy sa ibang lugar at distribution ang naghahati nito sa local users.',
      'Isang simplified path lang ang diagram kahit puwedeng maraming path ang actual network.',
    ],
  },
  'lesson:power-generation:0': {
    fil: [
      'Ginagawang elektrikal na enerhiya ang bahagi ng enerhiya mula sa ibang pinagmumulan.',
      'Maaaring paikutin ng hangin o dumadaloy na tubig ang baras ng generator.',
      'Sa selulang photovoltaic, lumilikha ang liwanag ng mga malayang tagapagdala ng karga na tumutulong sa pagdaloy ng kuryente.',
    ],
    taglish: [
      'Sa power generation, nagiging electrical energy ang bahagi ng input energy.',
      'Puwedeng paikutin ng wind o moving water ang generator shaft.',
      'Sa PV cell, light ang lumilikha ng mobile charge carriers para magkaroon ng current.',
    ],
  },
  'lesson:electrical-transmission:0': {
    fil: [
      'Kapag di-nagbabago ang resistansiya ng linya, ang power na nawawala bilang init ay proporsiyonal sa parisukat ng kuryenteng dumadaloy.',
      'Iisa ang daanan sa modelo at magkasabay ang phase ng boltahe at kuryente.',
      'Sa sistemang per unit, inihahambing ang bawat dami sa napili nitong batayan.',
    ],
    taglish: [
      'Sa fixed line resistance, proportional sa square ng current ang power loss.',
      'Sa single-path model, in phase ang voltage at current.',
      'Ang per-unit value ay relative sa napiling reference para sa quantity na iyon.',
    ],
  },
  'lesson:electrical-distribution:0': {
    fil: [
      'Ipinamamahagi ng mga sangay ang suplay ng kuryente sa mga lokal na gumagamit.',
      'Kung walang pagkawala at matatag ang daloy, ang kabuuang power ng mga sangay ay katumbas ng power mula sa suplay.',
      'Sa tunay na sistema, nagbabago ang pangangailangan ng mga gumagamit sa paglipas ng oras.',
    ],
    taglish: [
      'Sa distribution, maraming local consumer ang nakikibahagi sa supply.',
      'Sa steady at lossless na model, ang sum ng branch powers ay equal sa supply power.',
      'Sa actual network, nagbabago ang load over time.',
    ],
  },
  'lesson:electrical-substations:0': {
    fil: [
      'Pinag-uugnay ng substation ang mga bahagi ng network ng kuryente.',
      'Maaaring baguhin ng transformer ang antas ng boltahe.',
      'Nagtatagpo ang ilang daanan ng kuryente sa mga puntong dugtungan.',
    ],
    taglish: [
      'Ang substation ang nagkokonekta sa mga bahagi ng power network.',
      'Puwedeng baguhin ng transformer ang voltage level.',
      'Sa collection points nagtatagpo ang mga electrical path.',
    ],
  },
  'lesson:transmission-towers-and-insulators:0': {
    fil: [
      'Sinusuportahan ng tore ang linya habang hinahadlangan ng insulator ang paglipat ng karga sa balangkas.',
      'Inililipat din ng insulator sa balangkas ang puwersang mula sa linya.',
      'Maaaring magkaroon ng electric field sa insulator at sa hangin sa paligid dahil sa pagkakaiba ng potensiyal.',
    ],
    taglish: [
      'Ang tower ang sumusuporta sa span at ang insulator ang humahadlang sa charge transfer papunta sa frame.',
      'Dinadala rin ng insulator ang mechanical load mula sa line papunta sa frame.',
      'Puwedeng magkaroon ng electric field sa insulation at surrounding air dahil sa potential difference.',
    ],
  },
  'lesson:distribution-transformers:0': {
    fil: [
      'Inililipat ng transformer ang enerhiya sa ibang antas ng boltahe.',
      'Pinag-uugnay ng nagbabagong magnetic flux ang dalawang pangkat ng winding.',
      'Sa ideal na modelo, magkapantay ang pumapasok at lumalabas na power.',
    ],
    taglish: [
      'Nagta-transfer ng energy ang distribution transformer sa ibang voltage level.',
      'Changing magnetic flux ang nagli-link sa dalawang winding group.',
      'Sa ideal model, equal ang input at output power.',
    ],
  },
  'lesson:introduction-to-power-quality:0': {
    fil: [
      'Inilalarawan ng kalidad ng kuryente ang paglihis ng anyo ng alon sa inaasahang hugis nito.',
      'Kabilang sa mga halimbawa ang pansamantalang pagbaba ng amplitude at saglit na pagkaputol ng suplay.',
      'Hugis ng alon ang ipinapakita ng modelo at wala itong takdang hangganan para sa kagamitan.',
    ],
    taglish: [
      'Sa power quality, ikinukumpara ang waveform sa expected reference.',
      'Mga example ang temporary dip, third harmonic at short interruption.',
      'Normalized ang vertical axis kaya walang equipment thresholds sa graph.',
    ],
  },
  'lesson:fundamentals-of-electrical-protection:0': {
    fil: [
      'Nililimitahan ng proteksiyon ang epekto ng di-karaniwang kondisyon sa sistema.',
      'Maaaring ihiwalay ang apektadong sangay sa pamamagitan ng pagkaputol ng daan ng suplay nito sa larawan.',
      'Kapag sa pinagsasaluhang daan naputol ang suplay, maaaring maraming sangay ang maapektuhan.',
    ],
    taglish: [
      'Nililimitahan ng protection ang epekto ng abnormal conditions.',
      'Sa diagram, puwedeng ma-isolate ang affected branch habang may supply pa ang ibang branch.',
      'Kapag shared path ang naputol, maraming branch ang puwedeng mawalan ng supply.',
    ],
  },
  'lesson:circuit-breakers:0': {
    fil: [
      'Pinuputol ng circuit breaker ang daanan ng kuryente sa pamamagitan ng paghihiwalay ng mga contact.',
      'Kapag magkadikit ang mga contact, tuloy ang daanan sa modelo.',
      'Sa tunay na kagamitan, maaaring magkaroon ng panandaliang arko habang naghihiwalay ang mga contact.',
    ],
    taglish: [
      'Kapag naghiwalay ang breaker contacts, napuputol ang current path sa model.',
      'Continuous ang conductive path kapag magkadikit ang contacts.',
      'Sa actual breaker, puwedeng magkaroon ng transient arc habang naghihiwalay ang contacts.',
    ],
  },
  'lesson:fuses:0': {
    fil: [
      'Maaaring uminit at matunaw ang elemento ng piyus kapag sapat na mataas ang dumadaloy na kuryente.',
      'Sa modelo, may puwang sa daanan ng kuryente kapag naputol ang elemento.',
      'Hindi tinataya ng larawan ang oras ng pagkatunaw.',
    ],
    taglish: [
      'Puwedeng uminit at matunaw ang fuse element kapag sapat na mataas ang current.',
      'Kapag interrupted na ang element, may gap sa current path sa model.',
      'Walang melting time o rating na ipinapakita ang viewer.',
    ],
  },
  'lesson:protective-relays:0': {
    fil: [
      'Sinusuri ng protective relay ang mga hudyat at maaari itong humiling ng tugon kapag may natukoy na kondisyon.',
      'Magkahiwalay na gawain ang pagpapadala ng hudyat at ang pisikal na pagputol ng sirkito.',
      'Ipinapakita sa modelo ang pagtukoy, pagpapasiya at pagtugon.',
    ],
    taglish: [
      'Binabasa ng protective relay ang signals at puwede itong mag-request ng response kapag may nakilalang condition.',
      'Magkaiba ang pagpapadala ng signal at ang physical interruption ng circuit.',
      'Sa model, hiwalay ang sensing, decision at response.',
    ],
  },
  'lesson:surge-protection-devices:0': {
    fil: [
      'Layunin ng aparatong ito na limitahan ang ilang panandaliang pagtaas ng boltahe.',
      'Inihahambing ng modelo ang dalawang magkaibang taas ng pulso sa iisang alon.',
      'Walang ipinahihiwatig na aktuwal na rating ang mga halagang ipinapakita.',
    ],
    taglish: [
      'Tumutulong ang surge protective device na limitahan ang ilang transient overvoltage.',
      'Magkaibang pulse height ang ipinapakita sa parehong sine wave.',
      'Relative lang ang amplitudes at walang device rating sa model.',
    ],
  },
  'lesson:grounding-and-bonding-concepts:0': {
    fil: [
      'Pinagdurugtong ng bonding ang mga konduktibong bahagi upang manatiling halos magkapantay ang potensiyal ng mga ito.',
      'Ang grounding ay pag-uugnay sa lupa bilang batayan ng potensiyal o daanan ng kuryente, depende sa gamit.',
      'Layunin lamang ng dalawang konsepto ang inilalarawan ng modelo.',
    ],
    taglish: [
      'Sa bonding, may electrical continuity ang conductive parts para halos pareho ang potential nila.',
      'Sa grounding, may connection sa earth para sa reference o current path depende sa context.',
      'Purpose lang ng dalawang concept ang ipinapakita sa model.',
    ],
  },
  'lesson:overcurrent-and-fault-concepts:0': {
    fil: [
      'Ang overcurrent ay pagdaloy ng kuryenteng lampas sa inaasahan o pinapayagang antas.',
      'Sa overload, maaari pa ring dumaan ang kuryente sa karaniwang daanan.',
      'Ang fault ay di-inaasahang kondisyong elektrikal gaya ng pagkakaroon ng bagong daanan.',
    ],
    taglish: [
      'Overcurrent ang tawag kapag mas mataas ang current kaysa sa expected o allowed level.',
      'Sa overload, puwedeng intended path pa rin ang dinadaanan ng current.',
      'Sa fault, may unintended electrical condition gaya ng bagong current path.',
    ],
  },
  'lesson:protection-coordination-fundamentals:0': {
    fil: [
      'Tinutukoy ng koordinasyon kung paano nauugnay ang mga tugon ng proteksiyon sa isa’t isa.',
      'Sa halimbawang mapili ang pagputol, ang apektadong sangay lang ang nawawalan ng suplay.',
      'Kapag sa pinagsasaluhang daan naputol ang suplay, pati ibang sangay ay nawawalan nito.',
    ],
    taglish: [
      'Sa protection coordination, pinag-aaralan kung paano magkakaugnay ang protective actions.',
      'Sa selective case, affected branch lang ang nawawalan ng supply.',
      'Kapag shared path ang naputol, pati unrelated branch ay nawawalan ng supply.',
    ],
  },
  'lesson:solar-photovoltaic-systems:0': {
    fil: [
      'Ginagawang elektrikal na enerhiya ng mga selula sa panel ang bahagi ng enerhiya ng liwanag.',
      'Dumaraan ang liwanag sa pananggalang na sapin sa harap bago makarating sa mga selula.',
      'Sa laboratoryo, hindi nagbabago ang lawak, temperatura at relatibong kahusayan ng pagpapalit ng enerhiya.',
    ],
    taglish: [
      'Kino-convert ng PV cells sa panel ang bahagi ng light energy sa electrical energy.',
      'Dumadaan ang light sa protective front layer bago makarating sa cells.',
      'Fixed sa lab ang area, temperature at relative conversion efficiency.',
    ],
  },
  'lesson:solar-cell-operating-principles:0': {
    fil: [
      'Tumutulong ang likas na electric field ng solar cell na paghiwalayin ang mga electron at butas na nalilikha ng liwanag.',
      'Maaaring magbigay ang nasipsip na photon ng sapat na enerhiya sa electron upang makaalis at mag-iwan ng butas.',
      'May daanan ang ilan sa mga tagapagdala ng karga patungo sa mga kolektor.',
    ],
    taglish: [
      'Ang built-in electric field ng solar cell ang tumutulong maghiwalay ng electrons at holes.',
      'Puwedeng magbigay ng sapat na energy ang absorbed photon para makaalis ang electron at mag-iwan ng hole.',
      'May path ang ilang charge carrier sa collection structures.',
    ],
  },
  'lesson:wind-energy-systems:0': {
    fil: [
      'Inililipat ng mga talim ang bahagi ng enerhiya ng hangin sa umiikot na baras upang makalikha ng kuryente.',
      'Kung hindi nagbabago ang densidad ng hangin, sakop na lugar at kahusayan, proporsiyonal ang power sa bilis ng hangin na pinarami sa sarili nito nang dalawang beses.',
      'Ang pag-ikot sa larawan ay hindi modelo ng tunay na tagakontrol ng bilis.',
    ],
    taglish: [
      'Pinapaikot ng wind ang blades at shaft para maging electrical output ang bahagi ng mechanical energy.',
      'Kapag fixed ang air density, swept area at efficiency, proportional ang power sa cube ng wind speed.',
      'Illustration lang ang blade motion at walang actual speed controller sa model.',
    ],
  },
  'lesson:hydroelectric-energy:0': {
    fil: [
      'Pinaiikot ng dumadaloy na tubig ang turbina na nagpapasa ng mekanikal na enerhiya sa generator sa pamamagitan ng baras.',
      'Ang generator ang lumilikha ng elektrikal na enerhiya mula sa pag-ikot.',
      'Sa modelo, hindi nagbabago ang taas ng bagsak ng tubig at ang salik ng pagpapalit ng enerhiya.',
    ],
    taglish: [
      'Pinapaikot ng moving water ang turbine at ipinapasa ng shaft ang mechanical energy sa generator.',
      'Ang generator ang gumagawa ng electrical output mula sa rotation.',
      'Fixed sa model ang available drop at conversion factor.',
    ],
  },
  'lesson:geothermal-energy:0': {
    fil: [
      'Nagmumula ang enerhiyang geothermal sa init na nakaimbak sa loob ng daigdig.',
      'Maaaring gamitin nang tuwiran ang init o gamitin ito sa paglikha ng kuryente.',
      'Sa paglikha ng kuryente, kailangan pa rin ng generator ang mekanikal na enerhiya mula sa makinang pinatatakbo ng init.',
    ],
    taglish: [
      'Sa geothermal system, galing sa loob ng Earth ang heat energy.',
      'Puwedeng gamitin ang heat directly o para sa electricity generation.',
      'Para makagawa ng electricity, kailangan pa rin ng generator ang mechanical input mula sa heat engine.',
    ],
  },
  'lesson:battery-energy-storage-concepts:0': {
    fil: [
      'Nag-iimbak ang baterya ng enerhiya sa anyong kemikal at naibabalik ang bahagi nito bilang elektrikal na enerhiya.',
      'Sa modelo, tumataas ang antas kapag positibo ang netong balanse at bumababa kapag negatibo ito.',
      'Ang antas sa larawan ay hiwalay na sukatan ng balanse ng enerhiya.',
    ],
    taglish: [
      'Chemical energy ang naka-store sa battery at bahagi nito ang puwedeng maging electrical output.',
      'Tumataas ang level sa positive net balance at bumababa sa negative net balance.',
      'Hiwalay sa physical layers ang normalized energy indicator sa model.',
    ],
  },
  'lesson:renewable-energy-conversion:0': {
    fil: [
      'Maaaring magbago ang anyo o kinaroroonan ng bahagi ng enerhiyang mula sa likas na pinagkukunan.',
      'Semikonduktor ang gamit sa photovoltaic at pag-ikot ng rotor ang gamit sa paglikha ng kuryente mula sa hangin.',
      'Sa halimbawa ng geothermal, direktang inililipat ang init nang walang paglikha ng kuryente.',
    ],
    taglish: [
      'Sa renewable conversion, nagbabago ang form o location ng bahagi ng input energy.',
      'Semiconductor ang gamit sa solar PV at rotor motion ang gamit sa wind generation.',
      'Sa geothermal example, direct heat transfer ang nangyayari nang walang electrical output.',
    ],
  },
  'lesson:introduction-to-inverters:0': {
    fil: [
      'Ginagawang alternating current o AC ng inverter ang direct current o DC na pumapasok dito.',
      'Sa larawan, hindi nagbabago ang boltahe sa pasukan at alon na sinusoidal ang boltahe sa labasan.',
      'Walang tinutukoy na paraan o kahusayan ng pagpapalit ang mga alon sa modelong ito.',
    ],
    taglish: [
      'Kino-convert ng inverter ang DC input sa AC output.',
      'Sa graph, constant ang input at sine wave ang output.',
      'Relative voltage lang ang traces kaya walang efficiency o topology na tinutukoy.',
    ],
  },
  'lesson:electrical-measurement-fundamentals:0': {
    fil: [
      'Binubuo ng bilang at yunit ang resulta ng pagsukat ng isang elektrikal na dami.',
      'Volt ang yunit ng boltahe, ampere ang sa kuryenteng dumadaloy at ohm ang sa resistansiya.',
      'May sariling iskala ang bawat dami sa larawan.',
    ],
    taglish: [
      'May number at unit ang electrical measurement.',
      'Volts ang para sa voltage, amperes sa current at ohms sa resistance.',
      'Magkakaiba ang scale ng bars para sa bawat quantity.',
    ],
  },
  'lesson:voltmeter:0': {
    fil: [
      'Sinusukat ng voltmeter ang pagkakaiba ng potensiyal na elektrikal.',
      'Ang isang volt ay katumbas ng isang joule na pagkakaiba sa enerhiya bawat coulomb ng karga.',
      'Nakahandang datos ang ipinapakita ng virtual na instrumento.',
    ],
    taglish: [
      'Potential difference ang binabasa ng voltmeter.',
      'Ang isang volt ay isang joule ng energy difference per coulomb ng charge.',
      'Prepared dataset ang pinapalitan ng selector sa model.',
    ],
  },
  'lesson:ammeter:0': {
    fil: [
      'Ipinapakita ng ammeter ang laki ng dumadaloy na kuryente.',
      'Ang isang ampere ay katumbas ng isang coulomb ng kargang dumaraan bawat segundo.',
      'Inihandang mga halimbawa ang ipinapakita sa aralin.',
    ],
    taglish: [
      'Current ang reading ng ammeter.',
      'Ang isang ampere ay isang coulomb ng charge per second.',
      'Synthetic samples ang readings sa lesson.',
    ],
  },
  'lesson:ohmmeter:0': {
    fil: [
      'Ipinapakita ng ohmmeter ang resistansiya sa ohm.',
      'Para sa ideal na linear na elemento na may dumadaloy na kuryente, makukuha ang resistansiya sa paghahati ng boltahe sa kuryenteng dumadaloy.',
      'Ang Ω ang sagisag ng ohm.',
    ],
    taglish: [
      'Resistance ang reading ng ohmmeter sa ohms.',
      'Para sa ideal linear element na may nonzero current, voltage divided by current ang resistance.',
      'Ang Ω ang symbol ng ohm.',
    ],
  },
  'lesson:digital-multimeter:0': {
    fil: [
      'Pinagsasama ng digital multimeter ang ilang uri ng pagsukat sa iisang instrumento.',
      'Mahalaga ang yunit dahil nagbabago ang kahulugan ng bilang ayon sa napiling uri ng pagsukat.',
      'May mga halimbawang boltahe, kuryenteng dumadaloy at resistansiya sa modelo.',
    ],
    taglish: [
      'Maraming measurement function ang digital multimeter sa iisang instrument.',
      'Kasama sa reading ang unit dahil depende sa mode ang ibig sabihin ng number.',
      'Synthetic voltage, current at resistance ang examples sa model.',
    ],
  },
  'lesson:oscilloscope:0': {
    fil: [
      'Ipinapakita ng oscilloscope kung paano nagbabago ang hudyat sa paglipas ng oras.',
      'Oras ang nasa pahalang na axis at relatibong halaga ng hudyat ang nasa patayong axis ng modelo.',
      'Kapag tumaas ang dalas, mas maraming buong siklo ang makikita sa parehong haba ng oras.',
    ],
    taglish: [
      'Sa oscilloscope, makikita kung paano nagbabago ang signal over time.',
      'Elapsed time ang horizontal axis at normalized signal ang vertical axis sa model.',
      'Kapag mas mataas ang frequency, mas maraming cycle ang kasya sa parehong time window.',
    ],
  },
  'lesson:wattmeter:0': {
    fil: [
      'Aktibong power ang ipinapakita ng wattmeter.',
      'Para sa mga sinusoidal na alon, P = Vrms Irms cos φ kung saan ang φ ay ang pagitan ng mga phase ng boltahe at kuryente.',
      'Ang produkto lamang ng dalawang halagang RMS ay apparent power.',
    ],
    taglish: [
      'Real power ang reading ng wattmeter.',
      'Sa sinusoidal case, P = Vrms Irms cos φ kung saan ang φ ang phase difference ng voltage at current.',
      'Apparent power ang RMS product kapag walang kasamang power factor.',
    ],
  },
  'lesson:measurement-accuracy-and-uncertainty:0': {
    fil: [
      'Ang accuracy ay ang lapit ng sukat sa angkop na batayan.',
      'Ang repeatability ay tumutukoy sa pagkakalat ng mga resulta sa paulit-ulit na pagsukat.',
      'Sa halimbawa, may nakapirming paglihis at paulit-ulit na pagkakasunod ng ingay sa hudyat.',
    ],
    taglish: [
      'Ang accuracy ay kung gaano kalapit ang reading sa tamang reference.',
      'Sa repeatability, tinitingnan ang scatter ng repeated measurements.',
      'Sa example, may fixed offset at repeatable noise sequence ang signal.',
    ],
  },
}
