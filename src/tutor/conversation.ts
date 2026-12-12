// Shared so the browser can limit what it sends to the Worker. Only whole
// follow-up prompts inherit a topic. Explicit new questions stand on their own.
const prompts = {
  short: /^(?:simplify(?: (?:it|that|this|mo))?|explain (?:it |that |this )?in (?:plain english|simpler? (?:terms|words))|explain (?:that |it )?more simply|make (?:it|that) simpler|sum (?:it|that) up|summarize(?: (?:it|that|this))?|what(?:'s| is) the main (?:point|idea)|in short|in (?:simpler? (?:words|terms)|plain english)|paki-?simple(?: naman)?|mas simple(?: pa)?|simple terms|paikliin mo|ano ang ibig sabihin (?:nito|niyan)|sa madaling salita|(?:ipaliwanag|explain mo) (?:ito |yan )?(?:nang |in )?(?:mas simple|simple terms))$/iu,
  more: /^(?:explain (?:further|more|in (?:more )?detail|(?:it|that|this)(?: (?:further|more|in (?:more )?detail))?)|tell me more(?: about (?:it|that|this))?|go (?:on|deeper)|elaborate(?: on (?:it|that))?|how does this affect the equipment|paki(?:paliwanag|[ -]explain) pa|(?:ipaliwanag|explain) (?:mo )?pa(?: nang kaunti)?|dagdagan mo pa|paano iyon|paano yan|more details)$/iu,
  why: /^(?:why(?: is that| does that happen| is that so)?|how (?:come|does that happen)|bakit(?: (?:po|ganun|ganoon|ganito|naman|kaya|nangyayari (?:ito|iyon|yan)))?|ano ang dahilan(?: nito)?)$/iu,
  example: /^(?:(?:give|show) (?:me )?(?:a simple |an(?:other)? )example|(?:a simple |an )?example|for example|like what|magbigay (?:ka )?ng (?:isang )?halimbawa|halimbawa(?: naman)?|pahingi (?:po )?ng (?:example|halimbawa)|(?:give|bigay) (?:me |mo )?(?:an )?example naman|sample naman)$/iu,
  formula: /^(?:explain (?:the |that )?previous formula|explain that formula|paliwanag ng nakaraang formula|what about the formula|what formula applies here|what formula is related to this|what(?:'s| is) the formula(?: for (?:it|this|that))?|ano (?:po )?ang (?:formula|pormula)(?: nito| niyan)?)$/iu,
  pronoun: /^(?:how does it work|paano (?:po )?ito gumagana)$/iu,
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
