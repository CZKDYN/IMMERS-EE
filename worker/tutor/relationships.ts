import type { TutorAnswer, TutorRequest } from '../../src/tutor/contracts.ts'
import type { Interpretation } from './intent.ts'
import { citations, corpusPassage, sourceContext } from './search.ts'
import { locked } from './synthesis.ts'

// Evaluate a narrow limiting case of Faraday's law. Steady flux, not the
// applied terminal voltage, is the condition in the reference model.
export async function limitingCase(raw: TutorRequest, query: Interpretation): Promise<TutorAnswer | undefined> {
  const explicit = /^(?:why (?:doesn't|does not|won't) (?:a |the )?transformer work (?:with|on) (?:steady |constant )?dc|bakit hindi gumagana ang transformer sa (?:steady )?dc)[?.!]*$/iu.test(raw.question)
  if (!explicit && query.turn !== 'steady') return
  const { context, language } = query.input
  const lesson = context?.lesson
  const transformer = lesson === 'single-phase-transformer' || lesson === 'three-phase-transformer' || lesson === 'distribution-transformers'
  const missing = (message: string): TutorAnswer => ({ kind: 'insufficient', message, resources: [], citations: [] })
  if (!explicit && !transformer) return missing('Which device do you mean? Name the equipment before comparing AC and DC.')
  const law = corpusPassage('lesson:single-phase-transformer:0')
  const flux = corpusPassage('term:magnetic-flux')
  if (!law || !flux || !await locked(law) || !await locked(flux)) return missing('The supporting flux references need review.')
  const [lead, reason] = {
    en: ['Once the core flux is constant, the secondary voltage induced by that flux is zero.',
      'A transformer needs changing flux linkage. Faraday’s law relates the induced voltage to the rate of change of flux, so a steady field alone cannot sustain it. This describes the steady state after a transient.'],
    fil: ['Kapag hindi na nagbabago ang flux sa core, zero ang boltahe na naiinduce nito sa secondary winding.',
      'Kailangan ng transformer ang pagbabago ng flux linkage. Ayon sa batas ni Faraday, nakasalalay ang boltahe sa bilis ng pagbabagong ito. Steady state ang tinutukoy dito, pagkatapos ng transient.'],
    taglish: ['Kapag constant na ang core flux, zero na ang induced voltage mula rito sa secondary winding.',
      'Kailangan ng changing flux linkage. Sa Faraday’s law, rate of change ng flux ang mahalaga. Steady state ito pagkatapos ng transient.'],
  }[language]
  const evidence = [law, flux]
  return { ...sourceContext(transformer ? context : undefined, evidence), kind: 'reference',
    message: lead + ' [1]' + (raw.style === 'beginner' ? '' : '\n\n' + reason + ' [1] [2]'),
    citations: citations(raw.style === 'beginner' ? [law] : evidence) }
}
