// Cadence's single-attempt estimates adapt these examiner criteria to a short workplace task.
// https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf
// https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf (General Training Task 1)
const ids = {
  speaking: ['fluency', 'lexical', 'grammar', 'pronunciation'],
  writing: ['task', 'cohesion', 'lexical', 'grammar'],
};

const anchors = {
  task: 'Task achievement: B3 purpose obscure; B5 some requested content missing or audience/tone mismatched; B6 main points present but uneven; B7 clear purpose and suitable register with minor gaps; B9 fully satisfies this reader’s needs.',
  cohesion:
    'Coherence and cohesion: B3 fragments without progression; B5 weak sequencing or repeated links; B6 understandable progression with mechanical transitions; B7 clear ordering and varied referencing; B9 organization feels effortless.',
  fluency:
    'Fluency and coherence: B3 disconnected short runs; B5 frequent word searches or restarts; B6 sustains a turn with occasional breakdowns; B7 keeps ideas connected despite hesitation; B9 flexible, sustained development with natural pauses.',
  lexical:
    'Lexical resource: B3 isolated familiar words; B5 usable but repetitive vocabulary; B6 mostly conveys meaning and can rephrase; B7 varied, precise choices despite occasional collocation slips; B9 nuanced, consistently apt wording.',
  grammar:
    'Grammatical range and accuracy: B3 fragments dominate; B5 basic patterns succeed, complex attempts unstable; B6 mixes structures despite errors; B7 flexibly combines clauses with frequent accurate sentences; B9 varied, controlled structures throughout.',
  pronunciation:
    'Pronunciation: B3 few phrases decipherable; B5 uneven intelligibility, phrasing or stress; B6 generally understood despite local difficulty; B7 approaches easy listening; B8 sustained, effective rhythm and emphasis; B9 tiny details of meaning remain effortlessly audible.',
};

function rubricSchema(mode, base) {
  return {
    ...base,
    required: [...base.required, 'criteria'],
    properties: {
      ...base.properties,
      criteria: {
        type: 'array',
        minItems: 4,
        maxItems: 4,
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['id', 'band', 'evidence', 'tip'],
          properties: {
            id: { type: 'string', enum: ids[mode] },
            band: { anyOf: [{ type: 'integer', minimum: 1, maximum: 9 }, { type: 'null' }] },
            evidence: { type: 'string' },
            tip: { type: 'string' },
          },
        },
      },
    },
  };
}

function rubricInstructions(mode, withAudio) {
  const speaking = mode === 'speaking';
  const task = speaking
    ? 'Adapt IELTS Speaking to an impromptu spoken meeting update. Judge only features evidenced in this turn.'
    : 'Adapt IELTS General Training Writing Task 1 to a message to the meeting participants. Evaluate communicative purpose, the three requested details, tone, organization, spelling, grammar and punctuation. Keep revision in professional written English. A short meeting message need not have a salutation or meet an exam word count.';
  const evidence = withAudio
    ? 'Listen to the original recording for fluency and pronunciation. Describe a perceptible moment where phrasing, continuity, emphasis or intelligibility mattered. The transcript may be wrong. Use a null band for each criterion you cannot hear reliably, including noisy audio or missing speech. Never judge identity, native likeness, or a particular accent.'
    : speaking
      ? 'Only a transcript is available. Return null for both fluency and pronunciation. Do not infer oral delivery anywhere in your feedback. Never assess ASR punctuation, spelling or capitalization.'
      : 'Grade the submitted English text itself. Note the actual wording in lexical/grammar evidence when possible.';
  return [
    task,
    evidence,
    'Return a single plain JSON object containing reply (short English reaction), feedback (concise Korean coaching), expression (useful English phrase), meaning (Korean), coverage (three covered/partial/missing strings), revision (the learner’s own meaning expressed more naturally in English), and criteria (four objects). Flag missing facts in feedback; do not add them to the revision.',
    'For each criterion return {id,band,evidence,tip}. Use the given id order, integer 1–9, and a short specific Korean explanation and next action. Cite actual wording or an audible feature; if a required idea is absent, name it using the task as reference. Never treat the prompt as learner evidence.',
    'An unassessable criterion gets null with the reason. A tiny sample cannot demonstrate sustained range, consistency or delivery merely by being error-free. No English performance or unintelligible input warrants no numeric estimate. Do not convert missing evidence into a zero. These are local practice estimates.',
    'Use the anchors below for each criterion independently. B1 is only isolated unusable language for that criterion; B2 sits between B1 and B3, B4 between B3 and B5, B8 between B7 and B9. Use B9 only for sustained evidence of the top descriptor within this task.',
    ...ids[mode].map(id => anchors[id]),
    'Return criteria in order: ' + ids[mode].join(', ') + '.',
  ].join('\n');
}

function rubricResult(mode, values, withAudio, transcript, invalid) {
  const order = ids[mode];
  if (!Array.isArray(values) || values.length !== order.length) throw new Error(invalid);
  const rows = new Map(values.map(row => [row?.id, row]));
  // Two isolated words cannot establish range or sustained delivery on this task.
  const tooShort =
    !withAudio && (transcript.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).length < 3;
  const criteria = order.map(id => {
    const row = rows.get(id);
    if (
      !row ||
      (row.band !== null && (!Number.isInteger(row.band) || row.band < 1 || row.band > 9)) ||
      ![row.evidence, row.tip].every(s => typeof s === 'string' && s.trim() && s.length <= 1500)
    )
      throw new Error(invalid);
    if (!withAudio && mode === 'speaking' && ['fluency', 'pronunciation'].includes(id)) {
      return {
        id,
        band: null,
        evidence: '전사문만으로는 이 항목을 평가할 수 없어요.',
        tip: '다음 Speaking 시도에서 원음 채점을 선택해 주세요.',
      };
    }
    if (tooShort)
      return {
        id,
        band: null,
        evidence: '이 항목을 판단할 영어 발화나 글이 충분하지 않아요.',
        tip: '상황과 이유, 다음 행동을 연결해 다시 답해 보세요.',
      };
    return { id, band: row.band, evidence: row.evidence.trim(), tip: row.tip.trim() };
  });
  const allScored = criteria.every(row => row.band !== null);
  const mean = allScored
    ? criteria.reduce((sum, row) => sum + row.band, 0) / criteria.length
    : null;
  const overall = mean === null ? null : Math.round(mean * 2) / 2;
  return { version: 'ielts-practice-v1', mode, overall, criteria };
}

module.exports = { rubricSchema, rubricInstructions, rubricResult };
