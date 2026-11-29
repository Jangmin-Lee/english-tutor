export default [
  {
    id: 'reporting-weekly-reports',
    aliases: ['보고서 취합', '업무 보고 모으기', '주간 실적 정리'],
    title: '세 팀의 주간 보고 합치기',
    situation: '세 팀의 주간 보고를 한 문서로 모았어요. 팀장에게 이번 주에 한 일을 설명해 보세요.',
    variants: [
      {
        phrase: 'consolidate reports',
        sentence: 'I consolidated the weekly reports from all three teams into a single document.',
        cue: '흩어져 있던 보고서를 하나의 공식 자료로 통합했다는 점을 강조해요. 결과물은 into 뒤에 붙여요.',
      },
      {
        phrase: 'combine reports',
        sentence: 'I combined the three teams’ weekly reports into one document.',
        cue: '여럿을 하나로 합쳤다는 사실을 간단히 전해요. 복잡한 정리 과정까지 암시할 필요가 없을 때 써요.',
      },
      {
        phrase: 'bring reports together',
        sentence: 'I brought together all three teams’ weekly reports in one document.',
        cue: '각 팀의 자료를 한곳에서 볼 수 있게 했다는 점에 초점을 둬요. 목적어가 길면 구동사 뒤에 통째로 놓을 수 있어요.',
      },
      {
        phrase: 'compile a report',
        sentence: 'I compiled a single report from the three teams’ weekly updates.',
        cue: '모은 자료로 만든 최종 보고서를 목적어로 둬요. 자료의 출처는 from 뒤에 와요.',
      },
    ],
  },
  {
    id: 'reporting-explain-forecast',
    aliases: ['전망이 달라진 이유', '예상치 수정 이유 설명'],
    title: '예측을 바꾼 이유 풀어 설명하기',
    situation:
      '회의에서 이미 언급한 문의량 예측을 다시 꺼내, 무료 체험 연장으로 다음 달 예상 문의량을 높인 이유를 자세히 설명했어요.',
    variants: [
      {
        phrase: 'elaborate on a forecast',
        sentence:
          'I elaborated on our forecast, explaining why a longer free trial meant more support requests next month.',
        cue: '이미 꺼낸 예측에 설명을 덧붙일 때 써요. 주제 앞의 on까지 함께 말해 보세요.',
      },
      {
        phrase: 'go into detail about a forecast',
        sentence:
          'I went into detail about why the longer free trial led us to forecast more support requests for next month.',
        cue: '구두 보고에서 설명의 깊이를 강조해요. about 뒤에 why로 시작하는 이유를 붙일 수 있어요.',
      },
      {
        phrase: 'spell out the reasoning',
        sentence:
          'I spelled out the reasoning behind our higher forecast for next month’s support requests after we extended the free trial.',
        cue: '상대가 추측할 필요 없이 판단의 근거를 분명하게 밝혔다는 뜻이에요. reasoning behind로 어떤 판단인지 이어요.',
      },
      {
        phrase: 'walk someone through a forecast',
        sentence:
          'I walked the team through why we expected more support requests next month after extending the free trial.',
        cue: '듣는 사람에게 차근차근 설명한 과정을 살려요. 누구에게 설명했는지 먼저 말하고 through를 이어요.',
      },
    ],
  },
  {
    id: 'reporting-interview-takeaways',
    aliases: ['고객 인터뷰 요약', '인터뷰 핵심 정리'],
    title: '인터뷰 결과를 세 가지로 요약하기',
    situation: '고객 인터뷰 결과가 길어서 팀에 전할 핵심을 세 가지로 줄였어요.',
    variants: [
      {
        phrase: 'summarize findings',
        sentence: 'I summarized the customer interview findings in three points for the team.',
        cue: '원래 내용을 짧게 정리했다는 가장 무난한 보고 표현이에요. in three points로 분량을 알려 줘요.',
      },
      {
        phrase: 'distill findings into takeaways',
        sentence: 'I distilled the customer interview findings into three takeaways for the team.',
        cue: '많은 정보에서 핵심을 추려 냈다는 분석 작업을 강조해요. into 뒤에 추린 결과를 놓아요.',
      },
      {
        phrase: 'boil findings down to key points',
        sentence: 'I boiled the customer interview findings down to three key points for the team.',
        cue: '복잡한 인터뷰 내용을 쉽게 줄여 말하는 회화 표현이에요. down to 뒤에는 남은 핵심을 붙여요.',
      },
      {
        phrase: 'pull out key points',
        sentence:
          'I pulled out three key points from the customer interviews to share with the team.',
        cue: '팀에 꼭 전하고 싶은 내용을 골라냈을 때 써요. 골라낸 것을 먼저 말하고 from으로 출처를 알려요.',
      },
    ],
  },
  {
    id: 'reporting-compare-estimates',
    aliases: ['견적 비교', '업체별 비용 비교'],
    title: '두 추정치의 차이 비교하기',
    situation: '구매 검토 자료에서 두 업체의 설치비 추정치를 나란히 놓고 차이를 살펴봤어요.',
    variants: [
      {
        phrase: 'compare estimates',
        sentence:
          'I compared the two vendors’ installation estimates side by side for the purchasing review.',
        cue: '비교한 대상들을 목적어로 간단히 말해요. side by side를 붙이면 나란히 두고 봤다는 뜻이 돼요.',
      },
      {
        phrase: 'set one estimate against another',
        sentence:
          'I set one vendor’s installation estimate against the other’s to see where they differed.',
        cue: '두 값을 맞대어 봤다는 느낌이에요. 기준으로 삼은 두 번째 대상은 against 뒤에 둬요.',
      },
      {
        phrase: 'examine differences between estimates',
        sentence:
          'I examined the differences between the two vendors’ installation estimates for our purchasing review.',
        cue: '차이를 들여다본 분석 작업을 강조해요. differences between 뒤에 비교 대상을 붙여요.',
      },
      {
        phrase: 'put estimates side by side',
        sentence:
          'I put the two installation estimates side by side so I could see how the vendors’ costs differed.',
        cue: '어떤 방식으로 비교했는지 눈에 그려지게 설명하는 일상적인 표현이에요.',
      },
    ],
  },
  {
    id: 'reporting-reconcile-totals',
    aliases: ['정산 금액 대조', '장부 차액 맞추기'],
    title: '별도 장부의 금액 맞추기',
    situation:
      '장부와 은행 명세서의 월말 금액이 달랐어요. 누락된 이체 한 건을 장부에 반영해 금액을 맞췄어요.',
    variants: [
      {
        phrase: 'reconcile the ledger with the statement',
        sentence:
          'I reconciled the ledger with the bank statement by recording a missing transfer.',
        cue: '두 회계 기록을 대조해 일치시켰을 때 쓰는 정확한 동사예요. with 뒤에 대조한 기록을 놓아요.',
      },
      {
        phrase: 'resolve a discrepancy',
        sentence:
          'I resolved the discrepancy between the ledger and the bank statement by adding the missing transfer.',
        cue: '금액 불일치라는 문제를 해결한 결과를 강조해요. between으로 달랐던 두 기록을 이어요.',
      },
      {
        phrase: 'bring the balances into line',
        sentence:
          'I brought the two month-end balances into line by entering the missing transfer in the ledger.',
        cue: '어긋나 있던 금액이 일치하게 된 변화를 강조해요. into line을 한 덩어리로 말해요.',
      },
      {
        phrase: 'correct an omission',
        sentence:
          'I corrected an omission in the ledger so its balance matched the bank statement.',
        cue: '빠뜨린 기록을 바로잡은 조치에서 출발해요. so 뒤에 그 결과를 붙여요.',
      },
    ],
  },
  {
    id: 'reporting-renewal-pattern',
    aliases: ['계약 갱신 추세', '재계약 패턴 분석'],
    title: '갱신 시점의 패턴 발견하기',
    situation:
      '월별 데이터를 보니 소규모 고객은 분기 마지막 달에 갱신하는 경향이 있었어요. 이 패턴을 처음 찾아냈어요.',
    variants: [
      {
        phrase: 'identify a pattern',
        sentence:
          'I identified a pattern of smaller accounts renewing in the last month of each quarter.',
        cue: '데이터에서 되풀이되는 규칙성을 찾아냈다는 분석 보고에 어울려요.',
      },
      {
        phrase: 'spot a trend',
        sentence:
          'I spotted a trend in renewals, with smaller accounts tending to renew in the last month of the quarter.',
        cue: '자료를 보다 경향이 눈에 띄었다는 회화 표현이에요. in 뒤에 관찰한 대상을 붙여요.',
      },
      {
        phrase: 'pick up on a pattern',
        sentence:
          'I picked up on a pattern of smaller accounts renewing in the final month of each quarter.',
        cue: '바로 드러나지 않던 신호를 알아차렸다는 느낌이에요. 마지막 전치사 on까지 묶어서 말해요.',
      },
      {
        phrase: 'notice a tendency',
        sentence:
          'I noticed a tendency for smaller accounts to renew in the last month of each quarter.',
        cue: '모든 고객에게 해당한다고 단정하지 않고 조심스럽게 경향을 말해요. for 뒤에 해당 집단을 넣어요.',
      },
    ],
  },
  {
    id: 'reporting-tag-feedback',
    aliases: ['고객 피드백 분류', '설문 응답 정리'],
    title: '고객 의견을 주제별로 묶기',
    situation: '설문에 적힌 자유 응답에 주제 라벨을 붙여, 배송과 결제 같은 주제별로 묶었어요.',
    variants: [
      {
        phrase: 'categorize responses by topic',
        sentence: 'I categorized the survey responses by topic, including shipping and billing.',
        cue: '분류 기준을 명확하게 전달해요. by topic처럼 by 뒤에 기준을 붙여요.',
      },
      {
        phrase: 'code responses by theme',
        sentence:
          'I coded the open-ended responses by theme, using labels such as shipping and billing.',
        cue: '질적 자료에 일관된 분류 기호를 붙이는 조사 업무에서 쓰는 표현이에요.',
      },
      {
        phrase: 'tag comments',
        sentence:
          'I tagged survey comments with labels like shipping and billing so we could group them by topic.',
        cue: '각 의견에 라벨을 붙인 구체적인 조작을 강조해요. 어떤 라벨인지는 with 뒤에 와요.',
      },
      {
        phrase: 'sort feedback into groups',
        sentence: 'I sorted the survey feedback into groups such as shipping and billing.',
        cue: '조사 용어 없이 정리한 결과를 쉽게 설명해요. into 뒤에 나눈 그룹을 놓아요.',
      },
    ],
  },
  {
    id: 'reporting-find-cause',
    aliases: ['데이터 이상 원인 분석', '가입자 급증 이유 조사'],
    title: '수치 급증의 원인 찾기',
    situation:
      '보고서의 신규 가입 수가 갑자기 뛰었어요. 데이터를 조사해 중복 이벤트가 원인임을 알아냈어요.',
    variants: [
      {
        phrase: 'trace a spike to its source',
        sentence: 'I traced the spike in reported sign-ups to duplicate events.',
        cue: '보이는 현상에서 출발해 원인을 거슬러 찾은 과정이에요. 현상을 목적어로 두고 to 뒤에 원인을 붙여요.',
      },
      {
        phrase: 'pinpoint the cause of a spike',
        sentence: 'I pinpointed duplicate events as the cause of the spike in reported sign-ups.',
        cue: '원인을 정확히 짚어 냈다는 확신을 전해요. 여러 가능성을 좁힌 뒤에 잘 맞아요.',
      },
      {
        phrase: 'attribute a spike to duplicate events',
        sentence:
          'I checked the data and attributed the spike in reported sign-ups to duplicate events.',
        cue: '근거를 바탕으로 어떤 현상을 특정 원인으로 설명해요. 현상과 이유 사이에 to를 넣어요.',
      },
      {
        phrase: 'get to the bottom of a spike',
        sentence:
          'I got to the bottom of the sign-up spike and found that the report was counting duplicate events.',
        cue: '이상 현상을 끝까지 조사해 밝혀냈다는 구두 보고에 어울리는 표현이에요.',
      },
    ],
  },
  {
    id: 'reporting-estimate-savings',
    aliases: ['절감 시간 예상', '자동화 효과 추산'],
    title: '자동화로 아낄 시간 추산하기',
    situation:
      '파일 처리 자동화 시범 결과를 바탕으로, 매달 약 열 시간을 아낄 수 있다고 추산했어요.',
    variants: [
      {
        phrase: 'estimate time savings',
        sentence:
          'I estimated from the pilot that automating file processing could save about ten hours a month.',
        cue: '시범 결과에서 대략적인 값을 구했다는 기본 표현이에요. could로 아직 예상인 효과를 전해요.',
      },
      {
        phrase: 'project monthly savings',
        sentence:
          'I used the pilot results to project savings of about ten hours a month from file automation.',
        cue: '이미 관측한 결과를 앞으로의 절감 시간으로 확장했음을 강조해요.',
      },
      {
        phrase: 'put a figure on potential savings',
        sentence:
          'I used the pilot to put a figure on the time file automation could save, roughly ten hours a month.',
        cue: '막연했던 기대 효과에 구체적인 수치를 붙였다는 느낌이에요. 예문의 could save는 아직 실현되지 않은 가능성을 나타내요.',
      },
      {
        phrase: 'work out how much time we could save',
        sentence:
          'I worked out from the pilot that automating file processing could save us roughly ten hours each month.',
        cue: '직접 따져 본 과정을 구어체로 말해요. roughly를 써서 추산치라는 뜻을 살려요.',
      },
    ],
  },
  {
    id: 'reporting-limit-claim',
    aliases: ['분석 결과의 한계', '결과 적용 범위 제한'],
    title: '결론이 적용되는 범위 밝히기',
    situation:
      '시험 결과는 데스크톱 사용자에게서만 나온 것이어서, 보고서에서 결론의 적용 대상을 데스크톱 사용자로 한정했어요.',
    variants: [
      {
        phrase: 'qualify a conclusion',
        sentence: 'I qualified the conclusion by noting that our test covered desktop users only.',
        cue: '결론을 얼마나 넓게 받아들여도 되는지 조건을 붙였다는 뜻이에요. by 뒤에 실제 조치를 말해요.',
      },
      {
        phrase: 'limit a claim to one group',
        sentence:
          'I limited the claim in the report to desktop users because they were the only group we tested.',
        cue: '어디까지 주장하는지 선을 그을 때 써요. 범위는 to 뒤에 붙여요.',
      },
      {
        phrase: 'add a caveat',
        sentence:
          'I added a caveat to the report that our conclusion applied only to desktop users.',
        cue: '보고서를 읽을 때 유의할 조건을 덧붙였다는 관점이에요. caveat 다음에 that절로 내용을 밝혀요.',
      },
      {
        phrase: 'narrow the scope of a conclusion',
        sentence:
          'I narrowed the scope of our conclusion to the desktop users represented in the test.',
        cue: '결론의 범위를 명시적으로 좁힌 편집 작업을 말해요. scope of 뒤에 어떤 결론인지 붙여요.',
      },
    ],
  },
  {
    id: 'reporting-graph-demand',
    aliases: ['문의량 시각화', '시간대별 통계 그래프'],
    title: '시간대별 문의량을 그래프로 보여 주기',
    situation: '오후 3시의 문의량 정점을 한눈에 볼 수 있게 시간대별 문의 건수를 그래프로 그렸어요.',
    variants: [
      {
        phrase: 'plot hourly volume',
        sentence: 'I plotted hourly support volume so the three o’clock peak was easy to see.',
        cue: '시간대별 값을 축 위에 표시했다는 구체적인 작업에 써요.',
      },
      {
        phrase: 'chart demand by hour',
        sentence: 'I charted support demand by hour to show the peak at three in the afternoon.',
        cue: '도표로 정리한 결과를 동사 하나로 간결하게 말해요. by hour는 집계 단위예요.',
      },
      {
        phrase: 'visualize a demand pattern',
        sentence: 'I visualized hourly support demand in a graph that showed the three p.m. peak.',
        cue: '숫자에서 패턴이 보이도록 시각화했다는 목적을 강조해요.',
      },
      {
        phrase: 'turn hourly counts into a graph',
        sentence:
          'I turned our hourly support counts into a graph so the team could see the peak at three p.m.',
        cue: '입력한 자료와 만든 산출물을 모두 보여 줘요. 원래 자료를 먼저 말하고 into 뒤에 완성한 그래프를 붙여요.',
      },
    ],
  },
  {
    id: 'reporting-define-active',
    aliases: ['지표 정의', '활성 사용자 기준 정하기'],
    title: '활성 사용자의 집계 기준 명시하기',
    situation:
      '대시보드 안내문에 지난 30일 동안 한 번이라도 로그인한 사람을 활성 사용자로 센다고 명시했어요.',
    variants: [
      {
        phrase: 'define an active user',
        sentence:
          'I defined an active user in the dashboard guide as someone who logged in at least once in the past thirty days.',
        cue: '용어와 정의를 직접 연결해요. 용어를 먼저 말하고 as 뒤에 그 뜻을 붙여요.',
      },
      {
        phrase: 'specify a criterion',
        sentence:
          'I specified at least one login in the past thirty days as the criterion for an active user in the guide.',
        cue: '집계에 쓰는 정확한 조건을 명문화했을 때 잘 맞는 표현이에요.',
      },
      {
        phrase: 'set out a counting rule',
        sentence:
          'I set out the rule in the guide that one login in the past thirty days was enough to count as active.',
        cue: '계산에 쓰는 규칙을 읽는 사람이 확인할 수 있게 적어 두었다는 점을 강조해요.',
      },
      {
        phrase: 'clarify who counts as active',
        sentence:
          'I clarified in the dashboard guide that anyone who logged in during the past thirty days counted as active.',
        cue: '어떤 사용자가 해당하는지 독자의 의문을 풀었다는 뜻이에요. that 뒤에 기준을 말해요.',
      },
    ],
  },
  {
    id: 'reporting-verify-invoices',
    aliases: ['비용 증빙 확인', '청구 내역 대조'],
    title: '청구서로 비용 표본 검증하기',
    situation:
      '비용 표에서 무작위로 스무 건을 뽑아 원본 청구서에 적힌 금액과 일치하는지 확인했어요.',
    variants: [
      {
        phrase: 'verify amounts against invoices',
        sentence:
          'I verified twenty randomly selected expense amounts against the original invoices.',
        cue: '믿을 만한 원본으로 정확성을 확인했음을 강조해요. 기준 문서는 against 뒤에 둬요.',
      },
      {
        phrase: 'cross-check entries',
        sentence:
          'I cross-checked a random sample of twenty expense entries against their invoices.',
        cue: '한 자료를 다른 독립적인 자료와 맞춰 확인하는 방법에 초점을 둬요.',
      },
      {
        phrase: 'spot-check expense amounts',
        sentence:
          'I spot-checked the expense table by comparing twenty random amounts with the original invoices.',
        cue: '전체 중 일부만 뽑아 점검했다는 범위를 분명히 해요. by 뒤에 방법을 이어요.',
      },
      {
        phrase: 'check a sample against source documents',
        sentence:
          'I checked twenty randomly selected expenses against the source invoices to see whether the amounts matched.',
        cue: '업무 용어에 익숙하지 않은 동료에게 표본과 원본을 그대로 풀어 말하는 표현이에요.',
      },
    ],
  },
  {
    id: 'reporting-source-trail',
    aliases: ['자료 출처 표시', '원본 데이터 링크'],
    title: '매출 수치의 출처 남기기',
    situation:
      '분기 요약본의 매출 수치가 나온 원본 시트를 다른 사람도 찾아볼 수 있도록 링크를 남겼어요.',
    variants: [
      {
        phrase: 'document the source',
        sentence:
          'I documented the source of the quarterly revenue figure by linking to the original sheet.',
        cue: '수치의 출처를 기록으로 남겼다는 점에 초점을 둬요. source of 뒤에는 근거가 필요한 수치가 와요.',
      },
      {
        phrase: 'link a figure back to its source',
        sentence:
          'I linked the revenue figure in the quarterly summary back to the sheet it came from.',
        cue: '요약 수치에서 원본으로 돌아가는 경로를 만들었다는 표현이에요. back to를 함께 써요.',
      },
      {
        phrase: 'cite the original sheet',
        sentence:
          'I cited the original sheet in the quarterly summary and included a link next to the revenue figure.',
        cue: '공식적으로 출처를 밝혔다는 뉘앙스예요. 인용한 자료를 동사 바로 뒤에 놓아요.',
      },
      {
        phrase: 'make a figure traceable',
        sentence:
          'I made the quarterly revenue figure traceable by adding a link to the original sheet.',
        cue: '다른 사람이 수치의 근거까지 따라갈 수 있게 된 결과를 강조해요.',
      },
    ],
  },
  {
    id: 'reporting-redact-names',
    aliases: ['개인정보 가리기', '고객 이름 삭제'],
    title: '공유용 문서에서 이름 지우기',
    situation: '외부 공유용 사례 보고서 사본에서 고객 이름을 모두 삭제했어요.',
    variants: [
      {
        phrase: 'redact customer names',
        sentence:
          'I redacted all customer names from the copy of the case report prepared for external sharing.',
        cue: '공개용 문서에서 민감한 정보를 지우거나 가리는 공식 표현이에요. from 뒤에는 문서를 놓아요.',
      },
      {
        phrase: 'remove names from a report',
        sentence: 'I removed every customer name from the external version of the case report.',
        cue: '전문 용어 없이 무엇을 어느 버전에서 뺐는지 바로 전해요.',
      },
      {
        phrase: 'strip out customer names',
        sentence:
          'I stripped out the customer names when I prepared the case report for external readers.',
        cue: '문서를 손보면서 특정 정보를 전부 걷어 냈다는 구두 보고에 잘 맞아요.',
      },
      {
        phrase: 'leave names out of a version',
        sentence:
          'I left all customer names out of the version of the case report intended for external readers.',
        cue: '공유본에 무엇을 의도적으로 싣지 않았는지 설명해요. 제외한 것을 먼저 말하고 out of 뒤에 문서를 놓아요.',
      },
    ],
  },
  {
    id: 'reporting-plain-language',
    aliases: ['전문 용어 풀어쓰기', '쉬운 말로 설명'],
    title: '기술 설명을 쉬운 말로 고치기',
    situation: '신입용 가이드의 로그인 오류 설명에 기술 용어가 많아서 일상적인 말로 고쳐 썼어요.',
    variants: [
      {
        phrase: 'simplify an explanation',
        sentence:
          'I simplified the explanation of login errors in the onboarding guide by using everyday language.',
        cue: '읽는 사람이 이해하기 쉬워진 효과를 강조해요. by 뒤에 고친 방법을 붙여요.',
      },
      {
        phrase: 'rephrase technical terms',
        sentence:
          'I rephrased the technical terms in the guide’s login error section so new hires could follow it.',
        cue: '설명하려는 내용은 유지하면서 표현을 바꿨을 때 적절해요.',
      },
      {
        phrase: 'translate jargon into plain language',
        sentence:
          'I translated the login error jargon in our onboarding guide into plain language.',
        cue: '어려운 말을 독자의 언어로 옮긴 작업이에요. 같은 영어 안에서 다시 풀어낸 경우에도 쓸 수 있어요.',
      },
      {
        phrase: 'rewrite a section in everyday English',
        sentence: 'I rewrote the onboarding guide’s section on login errors in everyday English.',
        cue: '어느 부분을 실제로 다시 썼는지 말해요. in 뒤에 새 글의 문체를 붙여요.',
      },
    ],
  },
  {
    id: 'reporting-checklist',
    aliases: ['마감 점검표 만들기', '업무 절차 목록 정리'],
    title: '마감 절차를 체크리스트로 바꾸기',
    situation: '문단으로 적혀 있던 월말 마감 절차를 순서대로 확인할 수 있는 체크리스트로 바꿨어요.',
    variants: [
      {
        phrase: 'convert instructions into a checklist',
        sentence:
          'I converted the month-end close instructions from paragraphs into a step-by-step checklist.',
        cue: '기존 형식과 새 형식을 모두 보여 줘요. from 뒤에 출발점, into 뒤에 완성 형태를 둬요.',
      },
      {
        phrase: 'reformat a procedure',
        sentence:
          'I reformatted the month-end close procedure as a checklist with the steps in order.',
        cue: '절차 자체보다 정보를 보여 주는 형식을 바꿨을 때 맞아요. 새 형식은 as 뒤에 와요.',
      },
      {
        phrase: 'break a procedure down into steps',
        sentence:
          'I broke the month-end close procedure down into individual steps for a checklist.',
        cue: '긴 설명을 작은 행동 단위로 나눈 작업을 강조해요. down into를 함께 말해요.',
      },
      {
        phrase: 'turn a write-up into a checklist',
        sentence:
          'I turned the month-end close write-up into a checklist that follows the order of the work.',
        cue: '서술식 문서가 바로 쓸 수 있는 도구로 바뀌었다는 점을 쉽게 전해요.',
      },
    ],
  },
  {
    id: 'reporting-revise-draft',
    aliases: ['피드백 반영', '검토 후 초안 수정'],
    title: '검토 의견을 초안에 반영하기',
    situation:
      '법무팀이 초안의 환불 조건을 더 명확히 써 달라고 해서, 그 의견을 반영해 해당 문단을 고쳤어요.',
    variants: [
      {
        phrase: 'incorporate feedback into a draft',
        sentence: 'I incorporated Legal’s feedback into the draft by clarifying the refund terms.',
        cue: '받은 의견을 실제 문서에 담았다는 뜻이에요. 의견을 목적어로, 문서를 into 뒤에 둬요.',
      },
      {
        phrase: 'revise a paragraph in response to feedback',
        sentence:
          'I revised the refund paragraph in response to Legal’s request for clearer terms.',
        cue: '바꾼 문단을 먼저 말하고 in response to로 수정의 계기를 이어요.',
      },
      {
        phrase: 'address a reviewer’s comment',
        sentence: 'I addressed Legal’s comment by rewriting the paragraph on refund terms.',
        cue: '검토자가 지적한 한 가지를 처리했다고 보고할 때 써요. by 다음에는 취한 조치를 말해요.',
      },
      {
        phrase: 'work feedback into a revision',
        sentence: 'I worked Legal’s feedback into a clearer version of the refund paragraph.',
        cue: '피드백을 녹여 자연스럽게 문안을 고쳤다는 회화 표현이에요. 의견을 먼저 말하고 into 뒤에 수정본을 붙여요.',
      },
    ],
  },
  {
    id: 'reporting-annotate-chart',
    aliases: ['그래프에 주석 달기', '이상치 설명'],
    title: '차트의 특이값에 설명 붙이기',
    situation:
      '거래량 차트의 6월 급등 지점에 메모를 붙여, 한 번뿐인 대량 주문 때문이었다고 설명했어요.',
    variants: [
      {
        phrase: 'annotate a chart',
        sentence:
          'I annotated the volume chart to explain that a one-time bulk order caused the June spike.',
        cue: '도표에 해설을 직접 달았다는 정확한 동사예요. to 뒤에 메모를 단 목적을 말해요.',
      },
      {
        phrase: 'label a spike',
        sentence:
          'I labeled the June spike on the volume chart with a note about the one-time bulk order.',
        cue: '특정 지점에 식별할 수 있는 설명을 달았음을 강조해요. with 다음에 붙인 내용을 넣어요.',
      },
      {
        phrase: 'add a note to a data point',
        sentence:
          'I added a note to the June data point explaining that a single bulk order had pushed volume up.',
        cue: '어떤 지점에 무슨 메모를 붙였는지 그대로 묘사해요. explaining으로 설명 내용을 이어요.',
      },
      {
        phrase: 'call out a spike on a chart',
        sentence:
          'I called out the June spike on the chart with a note linking it to the one-time bulk order.',
        cue: '보는 사람이 특이점을 그냥 지나치지 않게 짚어 주었다는 뜻이에요.',
      },
    ],
  },
  {
    id: 'reporting-log-decision',
    aliases: ['회의록 작성', '회의 결과 정리', '결정 사항 기록'],
    title: '회의에서 결정된 내용을 기록하기',
    situation:
      '회의에서 재고 실사를 다음 달로 옮기기로 했어요. 회의록에 그 결정과 이유인 창고 이전을 적었어요.',
    variants: [
      {
        phrase: 'record a decision',
        sentence:
          'I recorded in the minutes that we moved the inventory count to next month because of the warehouse move.',
        cue: '공식 회의록에 결정을 남긴 기본 표현이에요. that 뒤에 결정과 이유를 그대로 붙일 수 있어요.',
      },
      {
        phrase: 'capture the reason for a change',
        sentence:
          'I captured in the minutes how the warehouse move led us to postpone the inventory count until next month.',
        cue: '결정만 남긴 것이 아니라 그 근거까지 빠짐없이 담았다는 점에 초점을 둬요.',
      },
      {
        phrase: 'note a change in the minutes',
        sentence:
          'I noted in the minutes that the warehouse move meant delaying the inventory count until next month.',
        cue: '변경 사항을 간결히 적어 뒀다는 어감이에요. in the minutes로 기록 위치를 밝혀요.',
      },
      {
        phrase: 'write up a decision',
        sentence:
          'I wrote up our decision to postpone the inventory count until next month and noted the warehouse move as the reason in the minutes.',
        cue: '말로 합의한 내용을 글로 정리한 작업을 강조해요. 무엇을 문서화했는지 목적어로 붙여요.',
      },
    ],
  },
  {
    id: 'reporting-evidence',
    aliases: ['제안 근거 보강', '설문 결과 인용'],
    title: '제안서에 설문 근거 덧붙이기',
    situation:
      '주말 고객 응대를 늘리자는 제안의 근거로, 주말 응답을 원한다는 고객 설문 결과를 제안서에 넣었어요.',
    variants: [
      {
        phrase: 'support a recommendation with data',
        sentence:
          'I supported the recommendation for more weekend coverage with survey data showing customers wanted weekend replies.',
        cue: '제안과 그 근거를 한 문장에 연결해요. with 뒤에 증거를 놓아요.',
      },
      {
        phrase: 'back up a proposal',
        sentence:
          'I backed up our proposal for more weekend support with customer survey results about weekend replies.',
        cue: '자료로 제안에 힘을 실었다는 구어체예요. 두 단어로 된 동사 뒤에 제안을 목적어로 놓아요.',
      },
      {
        phrase: 'substantiate a recommendation',
        sentence:
          'I substantiated our recommendation for more weekend coverage with survey evidence of demand for weekend replies.',
        cue: '주장을 뒷받침할 실질적인 자료를 제시했다는 격식 있는 표현이에요.',
      },
      {
        phrase: 'make the case for a change',
        sentence:
          'I used the survey results on weekend replies to make the case for expanding weekend support.',
        cue: '자료를 제시해 어떤 변화가 필요한지 설득했다는 활동을 강조해요. for 뒤에 제안한 행동을 붙여요.',
      },
    ],
  },
  {
    id: 'reporting-quantify-time',
    aliases: ['업무 개선 효과 측정', '처리 시간 단축 성과'],
    title: '처리 시간이 얼마나 줄었는지 재기',
    situation:
      '신청 양식을 개편한 뒤 완료 시간을 전후로 비교했더니 평균 이 분이 줄었어요. 이 변화를 수치로 제시했어요.',
    variants: [
      {
        phrase: 'quantify the impact',
        sentence:
          'I quantified the impact of the form redesign by showing a two-minute drop in average completion time.',
        cue: '막연한 개선을 숫자로 제시한 점을 강조해요. 영향이라는 명사를 목적어로 두고 by 뒤에 확인한 차이를 붙여요.',
      },
      {
        phrase: 'measure the change',
        sentence:
          'I measured the change after the form redesign and found that completion took two fewer minutes on average.',
        cue: '전후를 재서 확인한 결과를 전해요. found that 뒤에 실제 관측값을 붙여요.',
      },
      {
        phrase: 'calculate the time saved',
        sentence: 'I calculated that the redesigned form saved applicants two minutes on average.',
        cue: '걸린 시간을 계산해 절감량을 얻었다는 뜻이에요. saved 뒤에 누가 얼마나 아꼈는지 말해요.',
      },
      {
        phrase: 'put a number on the improvement',
        sentence:
          'I put a number on the improvement by showing that the redesigned form took two minutes less on average.',
        cue: '좋아졌다는 이야기에서 구체적 숫자로 넘어갈 때 쓰기 좋은 회화 표현이에요.',
      },
    ],
  },
  {
    id: 'reporting-date-format',
    aliases: ['날짜 표기 통일', '보고서 서식 맞추기'],
    title: '보고서의 날짜 형식 통일하기',
    situation: '보고서 표마다 날짜 표기가 달라서 연도, 월, 일 순서로 표시 형식을 모두 맞췄어요.',
    variants: [
      {
        phrase: 'standardize date formats',
        sentence:
          'I standardized the date formats across the report tables to show the year, month, and day in that order.',
        cue: '여러 곳에 같은 기준을 적용했다는 뜻이에요. across 뒤에 기준을 적용한 범위를 넣어요.',
      },
      {
        phrase: 'make date formats consistent',
        sentence:
          'I made the dates consistent across the report by using year-month-day format in every table.',
        cue: '독자가 보게 될 일관된 결과부터 말해요. by 뒤에 통일한 방식을 붙여요.',
      },
      {
        phrase: 'align date formats across tables',
        sentence:
          'I aligned the date formats across the tables so that each date started with the year, followed by the month and day.',
        cue: '서로 다르게 생긴 여러 표를 같은 표기 체계에 맞춘 작업을 강조해요.',
      },
      {
        phrase: 'switch to a common format',
        sentence: 'I switched every table in the report to a common year-month-day format.',
        cue: '기존 여러 방식에서 하나의 방식으로 바꾼 행동을 간단히 말해요. 도착점은 to 뒤에 와요.',
      },
    ],
  },
  {
    id: 'reporting-replace-duplicates',
    aliases: ['이메일 중복 제거', '메일 주소록 정리'],
    title: '메일링 목록에서 중복 주소 정리하기',
    situation:
      '행사 안내 메일을 보내기 전에, 목록에서 같은 이메일 주소가 여러 번 나오는 경우 한 건만 남겼어요.',
    variants: [
      {
        phrase: 'deduplicate a mailing list',
        sentence: 'I deduplicated the event mailing list by keeping one entry per email address.',
        cue: '데이터 정리 작업을 한 단어로 보고해요. by 뒤에 무엇을 중복으로 판단했는지 덧붙여요.',
      },
      {
        phrase: 'remove duplicate entries',
        sentence:
          'I removed duplicate entries from the event mailing list so each address appeared only once.',
        cue: '제거한 항목을 먼저 말하고 from 뒤에 원래 목록을 붙이는 보편적인 표현이에요.',
      },
      {
        phrase: 'filter out repeated addresses',
        sentence:
          'I filtered out repeated email addresses before we used the list for the event announcement.',
        cue: '목록을 걸러 내는 작업에 초점을 둬요. out을 붙여 중복 주소를 배제한 방향을 전해요.',
      },
      {
        phrase: 'clean up a mailing list',
        sentence:
          'I cleaned up the mailing list for the event announcement so it had just one entry per address.',
        cue: '목록을 정리했다는 일상적인 말로 시작해요. so 뒤에 남은 결과를 구체적으로 밝혀요.',
      },
    ],
  },
];
