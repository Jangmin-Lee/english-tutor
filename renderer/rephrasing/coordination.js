export default [
  {
    id: 'coordination-priorities',
    aliases: ['팀 간 의견 조율', '부서 간 합의', '우선순위 합의'],
    title: '두 팀의 우선순위 맞추기',
    situation:
      '영업팀과 지원팀은 다음 개발 과제에 대한 의견이 달랐다. 두 팀이 로그인 오류부터 해결하기로 합의하도록 도왔다.',
    variants: [
      {
        phrase: 'broker an agreement',
        sentence: 'I brokered an agreement between Sales and Support to fix the login issue first.',
        cue: '입장이 다른 두 팀 사이에서 합의를 이끌어 낸 내 역할을 강조해요.',
      },
      {
        phrase: 'find common ground',
        sentence:
          'I helped Sales and Support find common ground: both could get behind fixing the login issue first.',
        cue: '서로 받아들일 수 있는 접점을 찾았다는 말이에요.',
      },
      {
        phrase: 'get both teams on the same page',
        sentence: 'I got both teams on the same page about tackling the login issue first.',
        cue: '양쪽의 생각이 같아졌다는 것을 동료에게 편하게 말해요.',
      },
      {
        phrase: 'align teams on a priority',
        sentence: 'I aligned Sales and Support on one immediate priority: fixing the login issue.',
        cue: '무엇을 먼저 할지 맞췄다는 결과에 초점을 둬요. 우선순위 앞에 on이 와요.',
      },
    ],
  },
  {
    id: 'coordination-discovery',
    aliases: ['고객 니즈 파악', '고객 요구사항 확인'],
    title: '고객에게 구체적인 필요 묻기',
    situation:
      '고객과의 인터뷰에서 후속 질문을 던져, 새 대시보드를 쓸 때 지점별 재고를 봐야 한다는 점을 알아냈다.',
    variants: [
      {
        phrase: 'uncover a need',
        sentence:
          'I uncovered a need for branch-level inventory data by asking follow-up questions in the client interview.',
        cue: '질문을 통해 이전까지 드러나지 않았던 필요를 발견했을 때 써요.',
      },
      {
        phrase: 'elicit a requirement',
        sentence:
          'I elicited a specific dashboard requirement from the client: inventory by branch.',
        cue: '인터뷰에서 상대의 말을 끌어내 명확한 요구사항을 얻었다는 격식 있는 표현이에요.',
      },
      {
        phrase: 'draw out the details',
        sentence:
          'I drew out the details in the interview and learned that the client needed inventory figures for each branch.',
        cue: '대화를 이어 가며 막연한 요구를 구체화한 과정에 초점을 둬요.',
      },
      {
        phrase: 'pin down what someone needs',
        sentence:
          'I asked follow-up questions to pin down what the client needed to see: stock levels at each branch.',
        cue: '꼬리 질문으로 정확히 무엇이 필요한지 짚었다고 말할 때 자연스러워요.',
      },
    ],
  },
  {
    id: 'coordination-payment-terms',
    aliases: ['결제 조건 협상', '대금 지급일 조정'],
    title: '공급사와 지급 기한 협상하기',
    situation: '공급사와 협상해 대금 지급 기한을 30일에서 45일로 늘리는 데 합의했다.',
    variants: [
      {
        phrase: 'negotiate longer payment terms',
        sentence: 'I negotiated longer payment terms with the supplier, moving from 30 to 45 days.',
        cue: '조건을 주고받은 협상 과정을 설명해요. 협상 상대 앞에는 with를 써요.',
      },
      {
        phrase: 'secure an extension',
        sentence: 'I secured a 15-day extension on our original 30-day payment terms.',
        cue: '기한 연장을 실제로 확보했다는 성과를 강조해요.',
      },
      {
        phrase: 'work out a deal',
        sentence: 'I worked out a deal with the supplier to pay in 45 days instead of 30.',
        cue: '서로 받아들일 조건을 마련했다는 구어체예요.',
      },
      {
        phrase: 'agree on revised terms',
        sentence:
          'I agreed on revised terms with the supplier that gave us 45 days to pay instead of 30.',
        cue: '협상을 마치고 양쪽이 같은 조건에 동의했다는 점을 전해요.',
      },
    ],
  },
  {
    id: 'coordination-pilot-approval',
    aliases: ['파일럿 승인', '시험 운영 허가'],
    title: '시범 운영 승인받기',
    situation:
      '지원팀장이 두 지점에서 새 상담 절차를 시범 운영하도록 승인했다. 그 승인을 받아 낸 일을 보고한다.',
    variants: [
      {
        phrase: 'obtain approval for a pilot',
        sentence:
          'I obtained the support director’s approval for a pilot of the new service process at two branches.',
        cue: '승인권자와 대상이 분명한 공식 보고에 어울려요.',
      },
      {
        phrase: 'get the green light',
        sentence:
          'I got the green light from the support director to try the new service process at two branches.',
        cue: '일을 시작해도 좋다는 허락을 받았다고 구두로 전할 때 써요.',
      },
      {
        phrase: 'get someone to sign off on a plan',
        sentence:
          'I got the support director to sign off on testing the new service process at two branches.',
        cue: '누가 계획을 최종 승인했는지 드러내요. 승인한 내용 앞에는 on을 붙여요.',
      },
      {
        phrase: 'clear a plan with someone',
        sentence:
          'I cleared the two-branch trial of the new service process with the support director.',
        cue: '진행 전에 담당자에게 계획을 확인받았다는 말이에요. 사람은 with 뒤에 놓아요.',
      },
    ],
  },
  {
    id: 'coordination-onboarding',
    aliases: ['신입 온보딩', '신규 직원 교육'],
    title: '새 동료에게 업무 가르치기',
    situation: '새로 온 상담원 옆에서 환불 요청 한 건을 함께 처리하며 업무 절차를 알려 주었다.',
    variants: [
      {
        phrase: 'walk someone through a process',
        sentence: 'I walked our new agent through the refund process using a real request.',
        cue: '실제 요청을 보며 처음부터 끝까지 차례로 설명했다는 말이에요.',
      },
      {
        phrase: 'show someone the ropes',
        sentence: 'I showed our new agent the ropes by handling a refund request with her.',
        cue: '새 동료가 실무에 익숙해지도록 알려 줬다는 편한 표현이에요.',
      },
      {
        phrase: 'coach someone through a task',
        sentence: 'I coached our new agent through a refund request as we worked on it together.',
        cue: '상대가 직접 과제를 해 보는 동안 곁에서 지도한 점을 강조해요.',
      },
      {
        phrase: 'demonstrate a procedure',
        sentence:
          'I demonstrated the refund procedure to our new agent as we handled a request together.',
        cue: '절차를 실제 행동으로 보여 준 점이 중심이에요. 배우는 사람 앞에는 to를 써요.',
      },
    ],
  },
  {
    id: 'coordination-delegation',
    aliases: ['업무 위임', '브리핑 담당자 지정'],
    title: '고객 브리핑 맡기기',
    situation: '이번 주 금요일 고객 브리핑을 주도할 책임을 동료 미나에게 공식적으로 맡겼다.',
    variants: [
      {
        phrase: 'delegate responsibility for a briefing',
        sentence: 'I delegated responsibility for Friday’s client briefing to Mina.',
        cue: '내가 가진 책임을 다른 사람에게 부여했다는 관리 업무 표현이에요.',
      },
      {
        phrase: 'put someone in charge of a briefing',
        sentence: 'I put Mina in charge of Friday’s client briefing.',
        cue: '누가 책임자가 되었는지 사람을 먼저 내세워요.',
      },
      {
        phrase: 'assign someone the lead role',
        sentence: 'I assigned Mina the lead role in Friday’s client briefing.',
        cue: '업무를 배분하면서 맡긴 구체적인 역할을 설명해요.',
      },
      {
        phrase: 'entrust someone with a task',
        sentence: 'I entrusted Mina with leading Friday’s client briefing.',
        cue: '상대를 믿고 중요한 일을 맡겼다는 뜻이 더해져요. 사람 다음에 with를 써요.',
      },
    ],
  },
  {
    id: 'coordination-role-clarity',
    aliases: ['역할 분담', '부서별 책임 구분'],
    title: '팀 간 업무 경계 설명하기',
    situation:
      '공동 회의에서 고객 문의는 영업팀이 받고 기술 검토는 엔지니어링팀이 맡는다고 두 팀에 명확히 설명했다.',
    variants: [
      {
        phrase: 'clarify responsibilities',
        sentence:
          'I clarified the teams’ responsibilities: Sales would take client inquiries, and Engineering would handle technical reviews.',
        cue: '담당이 모호했던 부분을 분명히 설명했다는 뜻이에요.',
      },
      {
        phrase: 'spell out who does what',
        sentence:
          'I spelled out who would do what: Sales would field inquiries, and Engineering would review technical details.',
        cue: '누가 무엇을 할지 하나씩 명시했다는 말이에요.',
      },
      {
        phrase: 'draw a distinction between two roles',
        sentence:
          'I drew a distinction between Sales taking client inquiries and Engineering reviewing the technical details.',
        cue: '비슷해 보이거나 혼동할 수 있는 두 역할의 차이를 짚어요.',
      },
      {
        phrase: 'lay out the division of work',
        sentence:
          'I laid out the division of work in the meeting, with client inquiries going to Sales and technical reviews to Engineering.',
        cue: '분담 구조 전체를 한눈에 이해하도록 제시했다는 뜻이에요.',
      },
    ],
  },
  {
    id: 'coordination-request-trade',
    aliases: ['계약 조건 조정', '예산 내 범위 협상'],
    title: '같은 예산으로 계약 범위 바꾸기',
    situation:
      '고객과 합의해 계약에 있던 현장 교육 한 번을 온라인 교육 두 번으로 바꿨다. 총비용은 그대로다.',
    variants: [
      {
        phrase: 'renegotiate the scope',
        sentence:
          'I renegotiated the scope with the client, replacing one on-site session with two online sessions at the same price.',
        cue: '이미 합의했던 계약 범위를 다시 논의해 바꾼 점을 강조해요.',
      },
      {
        phrase: 'swap one deliverable for another',
        sentence:
          'I agreed with the client to swap one on-site session for two online sessions at no extra cost.',
        cue: '무엇을 빼고 무엇을 넣었는지 쉽게 보여 줘요. 기존 항목 뒤에 for를 써요.',
      },
      {
        phrase: 'strike a deal',
        sentence:
          'I struck a deal with the client to provide two online sessions in place of one on-site session for the same total fee.',
        cue: '무엇을 얼마에 제공할지 양쪽이 합의한 결과를 힘 있게 말해요.',
      },
      {
        phrase: 'revise an arrangement',
        sentence:
          'I revised our training arrangement with the client so they would get two online sessions instead of one on-site visit for the same fee.',
        cue: '양쪽이 정해 둔 운영 방식을 수정했다는 넓은 표현이에요.',
      },
    ],
  },
  {
    id: 'coordination-demo',
    aliases: ['고객 맞춤 데모', '청중에 맞춰 발표'],
    title: '청중에 맞게 시연 바꾸기',
    situation:
      '다음 제품 시연의 청중은 회계팀이다. 기존 시연을 수정해 월말 결산 업무를 중심으로 구성했다.',
    variants: [
      {
        phrase: 'tailor a demo to an audience',
        sentence: 'I tailored the demo to the accounting team by focusing on the month-end close.',
        cue: '특정 청중의 업무에 맞춰 내용과 예시를 골랐다는 뜻이에요.',
      },
      {
        phrase: 'adapt a presentation for a team',
        sentence:
          'I adapted our existing presentation for the accounting team, making the month-end close the focus.',
        cue: '이미 있던 자료를 대상에 맞게 바꿨다는 점이 드러나요.',
      },
      {
        phrase: 'rework a demo around a workflow',
        sentence: 'I reworked our demo around the accounting team’s month-end workflow.',
        cue: '업무 흐름을 중심축으로 삼아 시연 구성을 손봤다는 말이에요.',
      },
      {
        phrase: 'gear a demo toward an audience',
        sentence:
          'I geared the demo toward accountants by putting the month-end close front and center.',
        cue: '시연의 방향을 누구에게 맞췄는지 말해요. 대상 앞에는 toward를 써요.',
      },
    ],
  },
  {
    id: 'coordination-expectations',
    aliases: ['고객에게 지연 알리기', '일정 변경 안내', '납기 재안내'],
    title: '고객의 일정 기대 조정하기',
    situation:
      '금요일에 보고서를 받으려던 고객에게 검토가 화요일에 끝나므로 화요일이 가장 빠른 전달일이라고 미리 알렸다.',
    variants: [
      {
        phrase: 'reset expectations',
        sentence:
          'I reset the client’s expectations by explaining that review would run until Tuesday, our earliest delivery date.',
        cue: '고객이 이미 기대하던 일정을 현실적인 일정으로 조정했다는 뜻이에요.',
      },
      {
        phrase: 'level with a client',
        sentence:
          'I leveled with the client: the review would take until Tuesday, so a Friday delivery was out of reach.',
        cue: '반기기 어려운 소식을 솔직하게 말했다는 구어체예요.',
      },
      {
        phrase: 'give someone advance notice',
        sentence:
          'I gave the client advance notice that we could send the report on Tuesday at the earliest, after review.',
        cue: '날짜 자체보다 상대가 대비하도록 일찍 알려 준 점을 강조해요.',
      },
      {
        phrase: 'make a timeline clear',
        sentence:
          'I made the timeline clear to the client: the report could go out on Tuesday, once we finished the review.',
        cue: '검토 완료와 전달 시점을 짝지어 오해할 여지를 줄였다는 말이에요.',
      },
    ],
  },
  {
    id: 'coordination-feedback',
    aliases: ['사용자 피드백 요청', '시범 사용 후기 수집'],
    title: '시범 참여자에게 의견 구하기',
    situation:
      '예약 화면을 시범 사용한 지점장들에게 사용하면서 불편했던 점을 알려 달라고 요청했다.',
    variants: [
      {
        phrase: 'solicit feedback',
        sentence:
          'I solicited feedback from the branch managers on what they found frustrating about the booking screen.',
        cue: '피드백이 들어오기를 기다리지 않고 먼저 요청한 행동을 공식적으로 말해요.',
      },
      {
        phrase: 'invite people to weigh in',
        sentence:
          'I invited the branch managers to weigh in on the pain points they noticed during the booking trial.',
        cue: '경험이나 견해를 보태 달라고 열어 둔 어감이에요. 주제 앞에 on을 써요.',
      },
      {
        phrase: 'canvass a group for input',
        sentence:
          'I canvassed the branch managers for input on the difficulties they had with the booking screen.',
        cue: '여러 참여자의 의견을 두루 구했다는 뜻이에요.',
      },
      {
        phrase: 'ask what got in the way',
        sentence:
          'I asked the branch managers what got in the way when they used the booking screen.',
        cue: '실제로 어디에서 막혔는지 쉽게 풀어 묻는 방식이에요.',
      },
    ],
  },
  {
    id: 'coordination-endorsement',
    aliases: ['동료 의견 지지', '제안에 찬성'],
    title: '동료의 제안에 지지 표하기',
    situation: '계획 회의에서 접수 서식을 줄이자는 동료의 제안을 지지한다고 밝혔다.',
    variants: [
      {
        phrase: 'endorse a proposal',
        sentence:
          'I endorsed my colleague’s proposal to shorten the intake form at our planning meeting.',
        cue: '제안이 타당하다고 공식적으로 지지를 표한 경우에 써요.',
      },
      {
        phrase: 'back an idea',
        sentence:
          'I backed my colleague’s idea for a shorter intake form during the planning meeting.',
        cue: '누구의 아이디어를 지지했는지 짧고 자연스럽게 말해요.',
      },
      {
        phrase: 'speak in favor of a change',
        sentence: 'I spoke in favor of my colleague’s suggested change to shorten the intake form.',
        cue: '회의에서 직접 목소리를 내 찬성한 행동을 강조해요.',
      },
      {
        phrase: 'lend support to a proposal',
        sentence: 'I lent my support to my colleague’s proposal for a shorter intake form.',
        cue: '동료가 낸 안에 내 지지도 보탰다는 표현이에요.',
      },
    ],
  },
  {
    id: 'coordination-complaint',
    aliases: ['고객 불만 대응', '고객 항의 응대', '컴플레인 처리'],
    title: '불편을 겪은 고객 응대하기',
    situation:
      '세 번이나 같은 문제를 설명한 고객에게 다시 설명해야 했던 수고와 답답함을 이해한다고 말했다.',
    variants: [
      {
        phrase: 'acknowledge someone’s frustration',
        sentence:
          'I acknowledged the client’s frustration at having to explain the same issue three times.',
        cue: '상대의 불만을 분명히 인지하고 그 감정을 말로 받아 준 경우예요.',
      },
      {
        phrase: 'express empathy',
        sentence:
          'I expressed empathy for the client when they told me they’d had to describe the same issue three times.',
        cue: '해결책을 제시하기 전에 고객의 경험에 공감한 태도를 강조해요.',
      },
      {
        phrase: 'recognize the effort involved',
        sentence:
          'I told the client I recognized the effort it had taken to explain the same problem three times.',
        cue: '상대가 들인 수고를 알아주었다는 뜻이에요. 반복 설명이 끼친 부담에 초점을 둬요.',
      },
      {
        phrase: 'let someone know you understand',
        sentence:
          'I let the client know I understood how frustrating it was to go over the same problem three times.',
        cue: '공감한 내용을 동료에게 일상적인 말투로 보고해요.',
      },
    ],
  },
  {
    id: 'coordination-introduction',
    aliases: ['전문가 소개', '고객에게 담당자 연결'],
    title: '고객과 전문가 연결하기',
    situation:
      '데이터 이전을 준비하는 고객에게 사내 이전 전문가를 이메일로 소개해 두 사람이 직접 연락할 수 있게 했다.',
    variants: [
      {
        phrase: 'introduce a client to a specialist',
        sentence: 'I introduced the client to our migration specialist by email.',
        cue: '누구를 누구에게 소개했는지 가장 직접적으로 전달해요.',
      },
      {
        phrase: 'put people in touch',
        sentence: 'I put the client in touch with our migration specialist over email.',
        cue: '두 사람이 직접 연락을 주고받도록 연결한 결과가 중심이에요.',
      },
      {
        phrase: 'make an email introduction',
        sentence:
          'I made an email introduction between the client and our in-house migration specialist.',
        cue: '이메일로 양쪽을 처음 연결해 준 행동을 한 덩어리로 말해요.',
      },
      {
        phrase: 'connect someone with an expert',
        sentence: 'I connected the client with our migration expert in an introductory email.',
        cue: '도움이 필요한 사람과 해당 전문성을 가진 사람을 이어 준 점을 강조해요.',
      },
    ],
  },
  {
    id: 'coordination-mentoring',
    aliases: ['멘토 매칭', '신입 멘토링'],
    title: '멘토와 신입 연결하기',
    situation:
      '첫 고객 발표를 준비하는 신입 분석가를 발표 경험이 많은 시니어 분석가와 멘토·멘티로 연결했다.',
    variants: [
      {
        phrase: 'pair someone with a mentor',
        sentence:
          'I paired our new analyst with a senior mentor to help her prepare for her first client presentation.',
        cue: '두 사람을 짝지어 준 행동을 짧게 설명해요.',
      },
      {
        phrase: 'match someone with an experienced colleague',
        sentence:
          'I matched our new analyst with an experienced colleague who could coach her on her first client presentation.',
        cue: '신입에게 필요한 경험을 고려해 적합한 사람을 찾았다는 뜻이에요.',
      },
      {
        phrase: 'arrange mentoring',
        sentence:
          'I arranged mentoring for our new analyst with a senior colleague ahead of her first client presentation.',
        cue: '당사자들이 멘토링을 진행할 수 있도록 마련한 내 역할을 전해요.',
      },
      {
        phrase: 'set someone up with a mentor',
        sentence:
          'I set our new analyst up with a senior mentor for her first presentation to a client.',
        cue: '필요한 도움을 받을 수 있도록 연결했다는 구어체예요.',
      },
    ],
  },
  {
    id: 'coordination-invite-voice',
    aliases: ['회의 발언 유도', '동료 의견 듣기'],
    title: '발언 기회 마련하기',
    situation:
      '출시 회의에서 아직 말하지 않은 품질 담당자에게 테스트 결과를 설명해 달라며 발언 기회를 주었다.',
    variants: [
      {
        phrase: 'give someone the floor',
        sentence: 'I gave our QA lead the floor at the launch meeting to explain the test results.',
        cue: '회의 진행자로서 특정 사람에게 발언권을 넘겼을 때 어울려요.',
      },
      {
        phrase: 'bring someone into the discussion',
        sentence:
          'I brought our QA lead into the launch discussion by asking her to share the test results.',
        cue: '아직 참여하지 않던 사람을 대화에 포함한 행동이 중심이에요.',
      },
      {
        phrase: 'make room for someone to speak',
        sentence:
          'I made room for our QA lead to speak about the test results during the launch meeting.',
        cue: '발언할 시간이나 여유를 마련한 점을 강조해요.',
      },
      {
        phrase: 'invite someone to take the floor',
        sentence: 'I invited our QA lead to take the floor and talk us through the test results.',
        cue: '상대가 직접 설명하도록 정중하게 발언을 청한 표현이에요.',
      },
    ],
  },
  {
    id: 'coordination-credit',
    aliases: ['동료 공로 인정', '팀원 기여 칭찬'],
    title: '회의에서 동료의 기여 인정하기',
    situation:
      '팀 회고에서 청구 오류를 처음 발견한 사람이 동료 준이었다고 밝히며 그의 기여를 인정했다.',
    variants: [
      {
        phrase: 'give someone credit',
        sentence: 'I gave Jun credit in our retrospective for spotting the billing error first.',
        cue: '성과를 마땅히 인정받아야 할 사람에게 돌렸다는 말이에요. 구체적 행동은 for 뒤에 와요.',
      },
      {
        phrase: 'recognize someone’s contribution',
        sentence:
          'I recognized Jun’s contribution at the retrospective, noting that he was the first to catch the billing error.',
        cue: '공식적인 자리에서 기여를 인정한 일을 차분히 보고해요.',
      },
      {
        phrase: 'highlight someone’s role',
        sentence:
          'I highlighted Jun’s role in the retrospective as the person who first identified the billing error.',
        cue: '여럿이 한 일 중 한 사람이 맡은 부분을 드러내요.',
      },
      {
        phrase: 'give someone a shout-out',
        sentence:
          'I gave Jun a shout-out at the retrospective for being the first to catch the billing error.',
        cue: '동료들 앞에서 칭찬했다는 편한 표현으로 팀 안에서 쓰기 좋아요.',
      },
    ],
  },
  {
    id: 'coordination-confirm-terms',
    aliases: ['합의 내용 메일로 확인', '통화 내용 서면 확인'],
    title: '구두 합의를 서면으로 남기기',
    situation: '공급사와 통화로 합의한 월요일 배송 일정을 이메일로 다시 확인해 주었다.',
    variants: [
      {
        phrase: 'confirm an agreement in writing',
        sentence:
          'I confirmed our agreement on Monday delivery in writing after the call with the supplier.',
        cue: '전화로 정한 사항을 서면으로 확인했다는 공식적인 설명이에요.',
      },
      {
        phrase: 'follow up by email',
        sentence: 'I followed up with the supplier by email to confirm Monday’s delivery.',
        cue: '통화 다음에 취한 후속 행동을 설명해요. 사람은 with, 수단은 by 뒤에 놓아요.',
      },
      {
        phrase: 'put an agreement in writing',
        sentence: 'I put our Monday delivery agreement in writing and emailed it to the supplier.',
        cue: '구두 합의를 기록으로 남긴 점이 중심이에요.',
      },
      {
        phrase: 'send written confirmation',
        sentence:
          'I sent the supplier written confirmation of the Monday delivery we had agreed on by phone.',
        cue: '상대에게 실제로 전달한 확인 문서를 중심으로 말해요.',
      },
    ],
  },
  {
    id: 'coordination-paraphrase',
    aliases: ['고객 요청 재확인', '이해한 내용 되짚기'],
    title: '고객의 요청을 내 말로 확인하기',
    situation:
      '고객은 청구 총액이 아니라 주별 이용 건수를 보고 싶다고 했다. 내가 이해한 내용을 다른 말로 되짚어 확인했다.',
    variants: [
      {
        phrase: 'paraphrase a request',
        sentence:
          'I paraphrased the request to check that the client wanted weekly usage counts rather than billing totals.',
        cue: '상대의 표현을 그대로 반복하지 않고 의미를 살려 다시 말한 점을 강조해요.',
      },
      {
        phrase: 'reflect back what you heard',
        sentence:
          'I reflected back what I’d heard: the client wanted weekly usage counts rather than billing totals.',
        cue: '내가 들은 내용을 상대에게 되돌려 주며 맞게 들었는지 확인해요.',
      },
      {
        phrase: 'restate something in your own words',
        sentence:
          'I restated the client’s request in my own words: weekly usage counts, not billing totals.',
        cue: '내 말로 핵심을 다시 정리했다는 것을 자연스럽게 밝혀요.',
      },
      {
        phrase: 'check your understanding',
        sentence:
          'I checked my understanding by asking whether the client meant weekly usage counts instead of billing totals.',
        cue: '다르게 풀어 말한 목적이 정확한 이해였다는 데 초점을 둬요.',
      },
    ],
  },
  {
    id: 'coordination-decline',
    aliases: ['부탁 거절', '고객 요청 정중히 거절'],
    title: '공유할 수 없는 명단 요청 거절하기',
    situation:
      '협력사가 참석자 이메일 명단을 요청했다. 참석자 동의를 받지 않아 공유할 수 없다고 정중히 답했다.',
    variants: [
      {
        phrase: 'decline a request',
        sentence:
          'I declined the partner’s request for the attendee email list because we didn’t have the attendees’ consent.',
        cue: '무엇을 어떤 사유로 거절했는지 정중하게 보고해요.',
      },
      {
        phrase: 'turn down a request',
        sentence:
          'I turned down the request for attendee emails and explained to the partner that we didn’t have consent to share them.',
        cue: '요청을 받아들이지 않았다는 일상적인 구동사예요.',
      },
      {
        phrase: 'push back on a request',
        sentence:
          'I pushed back on the partner’s request, explaining that I couldn’t share attendee emails without consent.',
        cue: '상대가 요구한 방식에 이의를 제기한 점을 강조해요. 뒤에서 최종 답변도 밝혀 줘요.',
      },
      {
        phrase: 'explain why you cannot share information',
        sentence:
          'I explained to the partner why I couldn’t share the email list: the attendees hadn’t agreed to it.',
        cue: '거절 자체보다 상대가 납득할 수 있도록 이유를 설명한 행동을 전해요.',
      },
    ],
  },
  {
    id: 'coordination-decision',
    aliases: ['대안 비교 후 선택', '디자인 시안 결정'],
    title: '두 시안 중 하나 선택하기',
    situation: '두 가입 화면을 비교한 뒤 선택 항목이 더 적은 간단한 시안을 골랐다.',
    variants: [
      {
        phrase: 'opt for a design',
        sentence: 'I compared the two sign-up designs and opted for the one with fewer choices.',
        cue: '여러 대안 중 무엇을 골랐는지 간결하게 말해요. 선택 대상 앞에 for를 써요.',
      },
      {
        phrase: 'settle on an option',
        sentence:
          'I settled on the simpler sign-up screen after comparing how many choices each design presented.',
        cue: '검토 과정을 거쳐 최종안에 이르렀다는 뜻이에요.',
      },
      {
        phrase: 'select the simpler alternative',
        sentence:
          'I selected the simpler of the two sign-up screens because it offered fewer choices.',
        cue: '비교 기준과 선택 결과를 공식적으로 전달할 때 어울려요.',
      },
      {
        phrase: 'go with a design',
        sentence:
          'I looked at both sign-up screens and went with the one that gave users fewer choices.',
        cue: '팀원에게 내가 고른 안을 편하게 전하는 말이에요.',
      },
    ],
  },
  {
    id: 'coordination-availability',
    aliases: ['일정 조율', '일정 잡기', '시연 날짜 맞추기'],
    title: '여러 부서와 시연 날짜 정하기',
    situation:
      '영업팀과 제품팀의 일정을 맞춰 두 팀이 모두 참석할 제품 시연을 목요일 오전으로 확정했다.',
    variants: [
      {
        phrase: 'coordinate schedules',
        sentence:
          'I coordinated schedules with Sales and Product and booked the demo for Thursday morning.',
        cue: '각 팀의 시간을 대조하고 조율한 과정을 보여 줘요.',
      },
      {
        phrase: 'find a time that works for everyone',
        sentence:
          'I found a time that worked for both teams and scheduled the demo for Thursday morning.',
        cue: '두 팀 모두 참석 가능한 시간을 찾았다고 일상적으로 말해요.',
      },
      {
        phrase: 'lock in a time',
        sentence: 'I locked in Thursday morning for the demo with both Sales and Product.',
        cue: '조율이 끝나 일정이 확정됐다는 점에 힘을 줘요.',
      },
      {
        phrase: 'get a meeting on the calendar',
        sentence:
          'I got the joint demo with Sales and Product on the calendar for Thursday morning.',
        cue: '논의만 하던 일정이 실제 달력에 잡혔다는 구어체예요.',
      },
    ],
  },
  {
    id: 'coordination-reasoning',
    aliases: ['결정 이유 공유', '의사결정 배경 설명'],
    title: '결정 배경을 이해관계자에게 설명하기',
    situation:
      '운영위원회에 주말까지 상담 시간을 늘린 이유가 고객의 토요일 문의 증가였다고 설명했다.',
    variants: [
      {
        phrase: 'explain the reasoning behind a decision',
        sentence:
          'I explained the reasoning behind our longer support hours to the steering committee: Saturday inquiries had increased.',
        cue: '결정에 이른 사고 과정을 이해시키려 할 때 써요.',
      },
      {
        phrase: 'give the rationale for a change',
        sentence:
          'I gave the steering committee the rationale for extending support hours into the weekend, citing the rise in Saturday inquiries.',
        cue: '위원회나 경영진에게 결정의 근거를 제시하는 격식 있는 표현이에요.',
      },
      {
        phrase: 'put a decision in context',
        sentence:
          'I put the weekend support decision in context for the committee by describing the rise in Saturday inquiries.',
        cue: '결정만 알리지 않고 그 배경이 된 상황을 연결한 점을 강조해요.',
      },
      {
        phrase: 'talk someone through the thinking',
        sentence:
          'I talked the committee through the thinking behind weekend support, starting with the increase in Saturday inquiries.',
        cue: '상대가 논리를 따라오도록 말로 차근차근 풀어 줬다는 뜻이에요.',
      },
    ],
  },
  {
    id: 'coordination-consensus',
    aliases: ['최종 동의 확인', '팀 의견 모으기'],
    title: '결정 전 조원들의 동의 확인하기',
    situation:
      '디자인 검토를 끝내기 전에 조원 모두에게 물어, 더 큰 글꼴을 쓰는 데 전원이 동의한다는 것을 확인했다.',
    variants: [
      {
        phrase: 'verify that everyone agrees',
        sentence:
          'I checked with every team member to verify that everyone agreed on using the larger font.',
        cue: '추측으로 넘기지 않고 전원에게 직접 확인했다는 말이에요.',
      },
      {
        phrase: 'check for consensus',
        sentence:
          'I checked for consensus before closing the design review and confirmed that the whole team favored the larger font.',
        cue: '논의를 끝내기 전에 팀 전체 의견이 모였는지 살폈다는 표현이에요.',
      },
      {
        phrase: 'take a quick poll',
        sentence:
          'I took a quick poll before we wrapped up and confirmed that everyone was happy with the larger font.',
        cue: '한 명씩 선택을 확인한 간단한 조사 방식을 강조해요.',
      },
      {
        phrase: 'make sure everyone is on board',
        sentence:
          'I made sure everyone was on board with the larger font before we ended the design review.',
        cue: '팀원 모두가 선택에 동의하는지 챙겼다고 편하게 보고해요.',
      },
    ],
  },
];
