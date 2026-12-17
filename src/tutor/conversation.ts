// Shared so the browser can limit what it sends to the Worker. Only whole
// follow-up prompts inherit a topic. Explicit new questions stand on their own.
const prompts = {
  steady: /^(?:why (?:doesn't|does not|won't) it work (?:with|on) (?:steady |constant )?dc|what (?:about|if i use) (?:steady |constant )?dc|bakit hindi ito gumagana sa (?:steady )?dc)$/iu,
  language: /^(?:explain (?:it|that) in |in |paki-explain (?:ito )?sa )(?:english|filipino|taglish|tagalog)$/iu,
  step: /^(?:explain (?:the |that )?previous step|how did you (?:get|calculate) (?:it|that|the answer)|paano (?:mo )?nakuha (?:ang|yung) (?:sagot|result)|bakit (?:ganoon|ganun) (?:ang|yung) (?:computation|solusyon))$/iu,
  simulation: /^explain (?:it|that) using (?:the |this )?simulation$/iu,
  short: /^(?:make (?:it|that) shorter|explain (?:it |this )?like (?:i'm|i am) a beginner|paki[- ]explain nang mas simple|simplify(?: (?:it|that|this|mo))?|explain (?:it |that |this )?in (?:plain english|simpler? (?:terms|words))|explain (?:that |it )?more simply|make (?:it|that) simpler|sum (?:it|that) up|summarize(?: (?:it|that|this))?|what(?:'s| is) the main (?:point|idea)|in short|in (?:simpler? (?:words|terms)|plain english)|paki-?simple(?: naman)?|mas simple(?: pa)?|simple terms|paikliin mo|ano ang ibig sabihin (?:nito|niyan)|sa madaling salita|(?:ipaliwanag|explain mo) (?:ito |yan )?(?:nang |in )?(?:mas simple|simple terms))$/iu,
  more: /^(?:explain (?:further|more|in (?:more )?detail|(?:it|that|this)(?: (?:further|more|in (?:more )?detail))?)|tell me more(?: about (?:it|that|this))?|go (?:on|deeper)|elaborate(?: on (?:it|that))?|how does this affect the equipment|paki(?:paliwanag|[ -]explain) pa|(?:ipaliwanag|explain) (?:mo )?pa(?: nang kaunti)?|dagdagan mo pa|paano iyon|paano yan|more details)$/iu,
  why: /^(?:explain why (?:that|it) happens|why(?: is that| does that happen| is that so)?|how (?:come|does that happen)|bakit(?: (?:po|ganun|ganoon|ganito|naman|kaya|nangyayari (?:ito|iyon|yan)))?|ano ang dahilan(?: nito)?)$/iu,
  example: /^(?:pwede (?:ba|bang) bigyan mo ako ng (?:example|halimbawa)|another example|(?:give|show) (?:me )?(?:a simple |an(?:other)? )example|(?:a simple |an )?example|for example|like what|magbigay (?:ka )?ng (?:isang )?halimbawa|halimbawa(?: naman)?|pahingi (?:po )?ng (?:example|halimbawa)|(?:give|bigay) (?:me |mo )?(?:an )?example naman|sample naman)$/iu,
  formula: /^(?:explain (?:it|that) mathematically|explain (?:the |that )?previous formula|explain that formula|paliwanag ng nakaraang formula|what about the formula|what formula applies here|what formula is related to this|what(?:'s| is) the formula(?: for (?:it|this|that))?|ano (?:po )?ang (?:formula|pormula)(?: nito| niyan)?)$/iu,
  pronoun: /^(?:what does it do|how does (?:it|that) work|paano (?:po )?ito gumagana)$/iu,
}

export type FollowUp = keyof typeof prompts
export function followUpKind(text: string): FollowUp | undefined {
  const prompt = text.trim().replace(/\s+/gu, ' ').replace(/[?.!]+$/u, '')
    .replace(/^(?:(?:could|can|would) you (?:please )?|please )/iu, '')
    .replace(/,? (?:please|po)$/iu, '')
  return (Object.keys(prompts) as FollowUp[]).find(key => prompts[key].test(prompt))
}

export function previousSubject(history?: string[]) {
  const recent = history?.slice().reverse()
  return recent?.find(question => !followUpKind(question)) ?? recent?.find(question => followUpKind(question) === 'pronoun')
}

// Explicit language requests override automatic detection for this turn only.
// Neither the language choice nor any previous question is sent as free text.
export function requestedLanguage(question: string) {
  const match = /\b(?:in|sa) (english|filipino|tagalog|taglish)[?.!]*$/iu.exec(question.trim())?.[1].toLowerCase()
  if (match === 'english') return 'en'
  if (match === 'taglish') return 'taglish'
  if (match === 'filipino' || match === 'tagalog') return 'fil'
}

export function detectLanguage(question: string) {
  const explicit = requestedLanguage(question)
  if (explicit) return explicit
  if (/\b(?:paki[- ]?explain|explain mo|ano yung|bakit (?:ganoon|ganun) yung|pwede bang|sample naman|mas simple)\b/iu.test(question)) return 'taglish'
  if (/^(?:ano|bakit|paano|gaano|ipaliwanag|magbigay|pakipaliwanag|kalkulahin|ilang?|sa madaling salita)\b/iu.test(question.trim())) return 'fil'
  return 'en'
}
