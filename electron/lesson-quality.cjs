const korean = value => typeof value === 'string' && /[가-힣]/u.test(value);
const english = value => typeof value === 'string' && /[a-z]/i.test(value) && !korean(value);
const normalized = value =>
  String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

function reviewQuality(lesson) {
  const issues = [];
  const add = (reason, improvement) => issues.push({ reason, improvement });
  const { phrases, followups } = lesson;
  const guidance = {
    제목: lesson.title,
    '상황 설명': lesson.description,
    목표: lesson.goal,
    '제작 근거': lesson.reason,
    '연습 초점': lesson.focus,
  };
  const missingGuidance = Object.keys(guidance).filter(label => !korean(guidance[label]));
  if (missingGuidance.length)
    add(
      `${missingGuidance.join(', ')} 항목에서 한국어 안내를 찾을 수 없어요.`,
      '학습자가 어떤 상황에서 무엇을 말할지, 이 연습이 필요한 이유와 함께 한국어로 써 주세요.',
    );
  if (![lesson.english, lesson.role, lesson.opening, ...followups].every(english))
    add(
      '영어 제목, 상대 역할 또는 역할극 발화에 영어로 읽기 어려운 항목이 있어요.',
      '상대 역할을 영어로 정하고 첫 발화와 후속 질문을 자연스러운 영어로 써 주세요.',
    );
  if (
    !phrases.length ||
    !phrases.every(
      p =>
        english(p?.text) &&
        english(p?.example) &&
        korean(p?.meaning) &&
        korean(p?.translation) &&
        korean(p?.cue),
    )
  )
    add(
      '암기 표현에 영어 표현·예문 또는 한국어 뜻·번역·읽기 안내가 빠졌어요.',
      '각 표현에 실제로 말할 영어 예문과 한국어 뜻, 예문 번역, 읽기 안내를 붙여 주세요.',
    );
  const questions = [lesson.opening, ...followups].map(normalized);
  if (!followups.length || new Set(questions).size !== questions.length)
    add(
      '첫 발화에서 대화를 이어 갈 서로 다른 후속 질문이 부족해요.',
      '학습자가 이유, 사례 또는 다음 행동을 새로 설명하게 하는 질문으로 바꿔 주세요.',
    );
  const expressions = phrases.map(p => normalized(p?.text));
  if (new Set(expressions).size !== expressions.length)
    add(
      '암기 표현 목록에 같은 영어 표현이 여러 번 들어 있어요.',
      '겹치는 표현을 다른 역할이나 상황에 쓸 수 있는 표현과 예문으로 바꿔 주세요.',
    );
  if (phrases.length && phrases.every(p => normalized(p?.text) === normalized(p?.example)))
    add(
      '모든 예문이 암기 표현을 그대로 반복해 실제 쓰임을 확인하기 어려워요.',
      '시간, 상대 또는 행동을 구체화한 영어 예문과 그에 맞는 한국어 번역을 써 주세요.',
    );
  const fields = [
    ...Object.values(guidance),
    lesson.english,
    lesson.role,
    ...questions,
    ...phrases.flatMap(p => Object.values(p || {})),
    lesson.brief?.paragraph,
    lesson.brief?.sample,
  ];
  if (
    fields.some(value =>
      /^\s*(?:todo|tbd)\s*[.!?]?\s*$|\blorem ipsum\b|내용을 입력하세요|여기에 (?:작성|입력)하세요/i.test(
        value,
      ),
    )
  )
    add(
      '수업에 작성용 임시 문구가 남아 있어요.',
      '임시 문구를 이 수업의 상황에 맞는 완성된 문장으로 바꿔 주세요.',
    );
  return { status: issues.length ? 'needs-review' : 'passed', issues };
}

module.exports = { reviewQuality };
