// Each point describes one meaning a colleague needs to take away from the meeting.
const briefs = [
  {
    id: 'brief-release',
    title: '출시 일정 조율',
    audience: '프로젝트 팀',
    paragraph:
      '금요일에 새 예약 기능을 출시할 예정이었는데, 최종 테스트에서 같은 예약이 두 번 접수되는 문제가 발견됐습니다. 오늘 팀 회의에서 왜 금요일 출시가 어려운지 설명하고, 출시일을 다음 주 화요일로 옮겨도 될지 팀에 물어보세요.',
    terms: [
      ['중복 예약', 'duplicate booking'],
      ['출시를 미루다', 'push back the release'],
      ['동의를 구하다', 'ask for agreement'],
    ],
    points: [
      '원래 출시일이 금요일이라고 밝혔다.',
      '한 예약이 두 번 접수되는 문제를 설명했다.',
      '다음 주 화요일로 출시를 옮기는 데 동의를 구했다.',
    ],
    sample:
      'We planned to launch on Friday, but our final tests showed that a single booking can go through twice. Would everyone be comfortable moving the launch to next Tuesday?',
  },
  {
    id: 'brief-bottleneck',
    title: '병목 지점 설명',
    audience: '운영팀과 영업팀',
    paragraph:
      '견적서는 이미 모두 작성됐지만 팀장 한 명만 승인할 수 있어서 고객 세 곳이 답을 기다리고 있습니다. 영업팀 회의에서 이 상황을 예로 들어 ‘병목’이 무슨 뜻인지 풀어 설명하고, 이번 주만 승인 담당자를 한 명 더 두자고 제안하세요.',
    terms: [
      ['병목', 'bottleneck'],
      ['승인 담당자', 'approver'],
      ['임시로', 'temporarily'],
    ],
    points: [
      '한 사람의 승인 단계에서 전체 흐름이 막히는 상황을 설명했다.',
      '견적을 기다리는 고객이 세 곳이라고 말했다.',
      '이번 주에만 승인 담당자 한 명을 추가하자고 제안했다.',
    ],
    sample:
      'The quotes are ready, but only one person can approve them. That one step is holding everything up, and three clients are waiting. Could we add a second approver just for this week?',
  },
  {
    id: 'brief-pilot',
    title: '시범 운영 제안',
    audience: '매장 운영 책임자',
    paragraph:
      '전 매장에 새 주문 화면을 바로 도입하자는 의견이 나왔습니다. 당신은 먼저 두 매장에서 2주 동안 써 보자고 제안하려고 합니다. 회의에서 ‘시범 운영’의 의미를 이 사례로 설명하고, 주문 대기 시간이 줄었는지 보고 확대 여부를 결정하자고 말하세요.',
    terms: [
      ['시범 운영', 'pilot'],
      ['대기 시간', 'wait time'],
      ['확대 도입하다', 'roll out more widely'],
    ],
    points: [
      '전체 도입에 앞서 작게 시험해 보자는 취지를 설명했다.',
      '두 매장에서 2주 동안 시험하자고 말했다.',
      '대기 시간이 줄었는지를 보고 확대 여부를 결정하자고 했다.',
    ],
    sample:
      'Could we try the new ordering screen on a small scale first? I suggest a two-week pilot at two stores. Then we can see whether wait times drop before deciding whether to roll it out everywhere.',
  },
  {
    id: 'brief-priority',
    title: '요청 두 건의 우선순위',
    audience: '고객지원팀과 개발팀',
    paragraph:
      '개발자 한 명이 이번 주에 한 가지 작업만 할 수 있습니다. 고객들이 지금 결제 단계에서 막히고 있고, 영업팀은 다음 달 시연에 쓸 대시보드도 요청한 상태입니다. 회의에서 어떤 일을 먼저 해야 하는지 이유를 설명하고, 다른 일은 언제 다시 논의할지 제안하세요.',
    terms: [
      ['우선순위를 두다', 'prioritize'],
      ['결제 단계', 'checkout'],
      ['다시 논의하다', 'revisit'],
    ],
    points: [
      '이번 주 개발 여력이 한 가지 작업으로 제한된다고 말했다.',
      '현재 고객 결제가 막혀 있어 결제 문제를 먼저 해결하자고 했다.',
      '대시보드 논의를 재개할 구체적인 시점을 제안했다.',
    ],
    sample:
      'We only have capacity for one task this week. I’d prioritize the checkout issue because customers can’t complete their purchases. Could we revisit the dashboard on Monday, ahead of next month’s demo?',
  },
  {
    id: 'brief-scope',
    title: '변경 요청과 범위 합의',
    audience: '고객사 담당자',
    paragraph:
      '고객이 금요일까지 받기로 한 월간 보고서에 지역별 분석도 넣어 달라고 했습니다. 지역별 수치는 다음 주 월요일에야 확정됩니다. 고객 회의에서 기존 보고서는 금요일에 보낼 수 있다고 알리고, 추가 분석은 별도로 월요일에 보내는 방안을 제안하세요.',
    terms: [
      ['기존 범위', 'original scope'],
      ['지역별 분석', 'regional breakdown'],
      ['별도로 전달하다', 'send separately'],
    ],
    points: [
      '기존 보고서는 금요일에 보낼 수 있다고 말했다.',
      '지역별 수치가 월요일에 확정된다고 설명했다.',
      '추가 분석만 월요일에 따로 보내자고 제안했다.',
    ],
    sample:
      'We can still send the original report on Friday. The regional figures won’t be final until Monday. Would it work for you if we sent the regional breakdown separately then?',
  },
  {
    id: 'brief-data',
    title: '엇갈린 지표 해석',
    audience: '주간 실적 회의 참석자',
    paragraph:
      '이번 달 문의 건수는 늘었는데 결제한 고객 수는 지난달과 같습니다. 한 동료는 문의가 늘었으니 판매도 좋아졌다고 말합니다. 회의에서 두 수치가 어떤 차이가 있는지 설명하고, 문의한 사람이 실제 결제까지 가는 비율을 함께 확인하자고 제안하세요.',
    terms: [
      ['문의 건수', 'number of inquiries'],
      ['결제 고객', 'paying customer'],
      ['전환율', 'conversion rate'],
    ],
    points: [
      '문의 건수는 늘었다고 말했다.',
      '결제 고객 수는 그대로여서 판매 개선으로 바로 해석하기 어렵다고 했다.',
      '문의에서 결제로 이어지는 비율을 확인하자고 제안했다.',
    ],
    sample:
      'We received more inquiries this month, but the number of paying customers stayed the same. Before we say sales improved, could we check what share of those inquiries turned into purchases?',
  },
  {
    id: 'brief-handoff',
    title: '회의 마무리와 담당 확인',
    audience: '프로젝트 착수 회의 참석자',
    paragraph:
      '착수 회의가 끝나갑니다. 디자인팀은 수요일까지 첫 시안을 보내고, 영업팀은 목요일 오전까지 고객 의견을 모으기로 했습니다. 회의를 진행하는 사람으로서 두 팀의 다음 행동을 정리하고, 이 일정에 문제가 있는지 마지막으로 확인하세요.',
    terms: [
      ['첫 시안', 'first draft'],
      ['의견을 모으다', 'collect feedback'],
      ['다음 단계', 'next steps'],
    ],
    points: [
      '디자인팀이 수요일까지 첫 시안을 보낸다고 정리했다.',
      '영업팀이 목요일 오전까지 고객 의견을 모은다고 정리했다.',
      '참석자에게 이 일정에 문제가 있는지 물었다.',
    ],
    sample:
      'To recap, Design will send the first draft by Wednesday, and Sales will collect client feedback by Thursday morning. Does anyone see a problem with that timeline?',
  },
  {
    id: 'brief-fallback',
    title: '가능성이 낮은 위험에 대비',
    audience: '서비스 운영 회의 참석자',
    paragraph:
      '내일 결제 시스템을 교체합니다. 문제가 생겼을 때 쓸 대체 절차를 미리 정해 두자는 것이 당신의 의견입니다. 회의에서 왜 대비가 필요한지 설명하고, 결제가 10분 넘게 중단되면 기존 시스템으로 되돌리자고 제안한 뒤 누가 판단을 맡을지 물어보세요.',
    terms: [
      ['대체 절차', 'fallback plan'],
      ['중단', 'outage'],
      ['기존 시스템으로 되돌리다', 'switch back to the old system'],
    ],
    points: [
      '시스템 교체 중 결제 중단에 대비해야 한다고 설명했다.',
      '중단이 10분을 넘으면 기존 시스템으로 돌아가자고 했다.',
      '복구 결정을 누가 맡을지 물었다.',
    ],
    sample:
      'We should agree on a fallback plan in case payments stop during tomorrow’s switch. If the outage lasts more than ten minutes, I suggest switching back to the old system. Who should make that call?',
  },
];

export const meetingBriefs = briefs.map(
  ({ id, title, audience, paragraph, terms, points, sample }) => ({
    id,
    title,
    english: '회의 즉석 설명',
    category: '회의',
    minutes: 3,
    goal: '상황을 읽은 뒤 회의 상대에게 전할 내용을 자신의 영어로 설명하세요.',
    role: audience,
    opening: '',
    phrases: [],
    brief: { paragraph, terms: terms.map(([ko, en]) => ({ ko, en })), points, sample },
  }),
);
