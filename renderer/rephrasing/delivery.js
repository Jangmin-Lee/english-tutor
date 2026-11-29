export default [
  {
    id: 'delivery-escalate',
    aliases: ['상사에게 보고', '상부 보고', '팀장에게 문제 알리기', '이슈 에스컬레이션'],
    title: '팀에서 풀지 못한 결제 오류 보고하기',
    situation: '결제 오류를 팀에서 해결하지 못해, 추가 지원을 결정할 수 있는 매니저에게 알렸어요.',
    variants: [
      {
        phrase: 'escalate an issue to a manager',
        sentence:
          'I escalated the unresolved payment issue to my manager for a decision on extra support.',
        cue: '팀의 권한으로 풀기 어려워 결정권자에게 넘겼다는 뜻이에요. 문제를 먼저 말하고 to 뒤에 결정권자를 둬요.',
      },
      {
        phrase: 'flag an issue for someone',
        sentence:
          'I flagged the unresolved payment issue for my manager so they could decide on extra support.',
        cue: '매니저가 문제를 놓치지 않게 짚어 줬다는 데 초점을 둬요. 누가 결정할지는 뒤에 덧붙여요.',
      },
      {
        phrase: 'raise an issue with someone',
        sentence: 'I raised the unresolved payment issue with my manager to discuss extra support.',
        cue: '문제를 대화의 안건으로 꺼냈을 때 써요. with 뒤에 논의한 상대가 와요.',
      },
      {
        phrase: "bring an issue to someone's attention",
        sentence:
          "I brought the unresolved payment issue to my manager's attention so they could consider extra support.",
        cue: '결정권자가 상황을 알게 한 행동을 정중하게 설명해요. attention 앞에는 알린 상대를 넣어요.',
      },
    ],
  },
  {
    id: 'delivery-rollout',
    aliases: ['신규 기능 출시', '단계적 배포'],
    title: '예약 기능을 단계별로 공개하기',
    situation: '새 예약 기능을 먼저 두 지점에 열고, 그다음 나머지 지점에 열었어요.',
    variants: [
      {
        phrase: 'roll out a feature in stages',
        sentence:
          'I rolled out the booking feature in stages, starting with two branches before adding the rest.',
        cue: '새 기능이 실제 사용자에게 공개되는 시점을 말해요. in stages로 순차 공개를 밝혀요.',
      },
      {
        phrase: 'phase in a feature',
        sentence:
          'I phased in the booking feature at two branches first and then at the remaining branches.',
        cue: '여러 곳에 조금씩 도입했다는 뜻을 동사 자체에 담아요.',
      },
      {
        phrase: 'stagger a launch',
        sentence:
          'I staggered the booking feature launch so that two branches got it before the others.',
        cue: '지점별 시작 시점을 어긋나게 잡은 일정 운영에 초점을 둬요.',
      },
      {
        phrase: 'enable a feature for users',
        sentence:
          'I enabled the booking feature for two branches first and then switched it on for the rest.',
        cue: '설정이나 권한을 바꿔 해당 지점에서 실제로 쓸 수 있게 했다고 설명해요.',
      },
    ],
  },
  {
    id: 'delivery-revert',
    aliases: ['이전 버전 복구', '변경 사항 롤백'],
    title: '오류가 난 요금표를 이전 판으로 돌리기',
    situation: '새 요금표가 잘못된 금액을 표시해서, 고객 페이지를 어제 쓰던 요금표로 되돌렸어요.',
    variants: [
      {
        phrase: 'roll back a change',
        sentence:
          'I rolled back the pricing change on the customer page when the new table showed incorrect rates.',
        cue: '방금 적용한 변경을 취소한 조치에 초점을 둬요.',
      },
      {
        phrase: 'revert to an earlier version',
        sentence:
          "I reverted to yesterday's pricing table on the customer page after the new one showed incorrect rates.",
        cue: 'to 뒤에 돌아간 버전을 넣어 어느 상태로 복귀했는지 말해요.',
      },
      {
        phrase: 'restore the previous version',
        sentence:
          'I restored the previous pricing table on the customer page after the new one showed incorrect rates.',
        cue: '이전 판을 다시 사용 가능한 상태로 복원한 결과를 강조해요.',
      },
      {
        phrase: 'switch back to a previous version',
        sentence:
          "I switched the customer page back to yesterday's pricing table because the new one showed incorrect rates.",
        cue: '잘못된 판에서 기존 판으로 다시 바꾼 일을 동료에게 구어체로 전해요.',
      },
    ],
  },
  {
    id: 'delivery-defer',
    aliases: ['일정이 밀렸어요', '일정 연기', '일정을 늦추다', '마감 뒤로 미루기'],
    title: '이관 일정을 마감 뒤로 미루기',
    situation: '월말 마감과 겹치지 않도록 데이터 이관을 금요일에서 다음 월요일로 미뤘어요.',
    variants: [
      {
        phrase: 'defer a migration until Monday',
        sentence:
          'I deferred the data migration until Monday to avoid the month-end close on Friday.',
        cue: '중요한 사정 때문에 실행을 나중으로 넘겼다는 뜻으로, 공식적인 업무 보고에 어울려요.',
      },
      {
        phrase: 'push back a migration',
        sentence:
          'I pushed the data migration back from Friday to Monday to avoid the month-end close.',
        cue: '원래 일정에서 얼마나 뒤로 갔는지 from과 to로 보여 줘요.',
      },
      {
        phrase: 'reschedule a migration for Monday',
        sentence:
          'I rescheduled the data migration for Monday because Friday was the month-end close.',
        cue: '새로 확정한 날짜를 강조할 때 for 뒤에 날짜를 붙여요.',
      },
      {
        phrase: 'hold off on a migration',
        sentence:
          "I held off on the data migration until Monday so it wouldn't overlap with Friday's month-end close.",
        cue: '당장 진행하지 않고 기다리기로 한 판단을 말해요. on 뒤에는 미뤄 둔 작업이 와요.',
      },
    ],
  },
  {
    id: 'delivery-expedite',
    aliases: ['긴급 발주', '부품 납기 앞당기기'],
    title: '교체 부품을 급히 받기',
    situation:
      '목요일 수리에 맞춰 부품이 도착하도록, 공급사에 교체 부품 주문을 우선 처리해 달라고 요청했어요.',
    variants: [
      {
        phrase: 'expedite an order',
        sentence: "I asked the supplier to expedite the parts order for Thursday's repair.",
        cue: '절차를 신속히 처리해 달라는 구매·물류 업무의 표현이에요.',
      },
      {
        phrase: 'put a rush on an order',
        sentence: "I asked the supplier to put a rush on the parts order for Thursday's repair.",
        cue: '거래처에 급행 처리를 부탁한 일을 일상적인 말투로 전해요.',
      },
      {
        phrase: 'give an order priority',
        sentence:
          "I asked the supplier to give our parts order priority so it would arrive in time for Thursday's repair.",
        cue: '공급사가 다른 주문보다 우리 주문을 먼저 처리해 주길 바랐을 때 써요.',
      },
      {
        phrase: 'speed up delivery',
        sentence:
          "I asked the supplier to speed up delivery of the replacement parts for Thursday's repair.",
        cue: '주문 절차보다 부품이 현장에 도착하는 시점에 초점을 둬요.',
      },
    ],
  },
  {
    id: 'delivery-reassign',
    aliases: ['인력 재배치', '바쁜 팀 지원 보내기'],
    title: '바쁜 반품 창구에 인원 옮기기',
    situation:
      '월요일 반품 창구에 일이 몰려서, 포장 업무를 하던 두 명을 그날 반품 처리에 배치했어요.',
    variants: [
      {
        phrase: 'reassign staff to another task',
        sentence: 'I reassigned two packers to returns on Monday to handle the rush.',
        cue: '담당 업무를 새로 지정한 관리자의 조치를 설명해요.',
      },
      {
        phrase: 'shift people over to another team',
        sentence: 'I shifted two people over from packing to returns for the Monday rush.',
        cue: '한쪽 인력을 다른 쪽으로 옮긴 움직임을 자연스러운 구어체로 말해요.',
      },
      {
        phrase: 'redeploy staff',
        sentence: 'I redeployed two packing staff to the returns desk to cover the Monday rush.',
        cue: '수요가 큰 곳에 기존 인력을 다시 투입한 운영 판단을 강조해요.',
      },
      {
        phrase: 'put extra hands on a task',
        sentence:
          'I put two extra hands on returns for the Monday rush by moving people over from packing.',
        cue: '추가 일손을 보탰다는 현장 말투예요. 어디서 인력을 데려왔는지도 이어 말할 수 있어요.',
      },
    ],
  },
  {
    id: 'delivery-unblock',
    aliases: ['폴더 권한 부여', '접근 허용', '막힌 업무 풀기'],
    title: '누락된 접근 권한 처리하기',
    situation:
      '테스트 담당자들이 공유 폴더를 열 수 없어 검토가 멈췄고, 내가 권한을 부여해 검토를 이어가게 했어요.',
    variants: [
      {
        phrase: 'unblock a review',
        sentence: 'I unblocked the review by giving the testers access to the shared folder.',
        cue: '권한 처리 덕에 멈춘 일이 다시 진행됐다는 효과를 먼저 말해요.',
      },
      {
        phrase: 'grant access to a folder',
        sentence:
          'I granted the testers access to the shared folder so they could resume the review.',
        cue: '누구에게 어떤 자원을 허용했는지 구체적으로 설명해요. access to 뒤에 대상을 둬요.',
      },
      {
        phrase: 'remove a roadblock',
        sentence:
          'I removed a roadblock for the testers by giving them permission to open the shared review folder.',
        cue: '업무를 가로막던 한 가지 장애물을 해소했다는 설명에 어울려요.',
      },
      {
        phrase: 'get a review moving again',
        sentence:
          'I got the review moving again by giving the testers permission to open the shared folder.',
        cue: '검토가 다시 돌아가기 시작했다는 결과를 동료에게 편하게 말해요.',
      },
    ],
  },
  {
    id: 'delivery-buffer',
    aliases: ['납기 지연 대비', '완충 기간 확보', '일정 여유 잡기'],
    title: '배송 지연에 대비해 여유 두기',
    situation:
      '부품 지연으로 생산이 밀릴 위험을 줄이려고, 납품 일정과 생산 시작 사이에 이틀을 비워 뒀어요.',
    variants: [
      {
        phrase: 'build a buffer into a schedule',
        sentence:
          'I built a two-day buffer into the production schedule in case the parts arrived late.',
        cue: '여유 시간을 계획에 처음부터 넣어 두었다는 점을 강조해요.',
      },
      {
        phrase: 'allow extra time for delays',
        sentence:
          'I allowed two extra days for shipping delays before production was due to start.',
        cue: '혹시 모를 지연을 위해 시간을 얼마나 더 잡았는지 말해요.',
      },
      {
        phrase: 'mitigate the risk of a delay',
        sentence:
          'I mitigated the risk of a production delay by leaving two days between parts delivery and the start of production.',
        cue: '위험을 줄인 목적을 먼저 말하고 by 뒤에 실제 조치를 설명해요.',
      },
      {
        phrase: 'leave room for a delay',
        sentence:
          'I left room for a shipping delay by keeping two days free before production started.',
        cue: '일정에 대응할 여지가 있었다는 뜻을 일상적인 표현으로 전해요.',
      },
    ],
  },
  {
    id: 'delivery-pinpoint',
    aliases: ['장비 이상 원인 파악', '센서 경보 조사'],
    title: '냉장고 온도 경보의 원인 찾기',
    situation:
      '냉장고에서 온도 경보가 반복됐고, 조사 끝에 헐거운 센서 선이 원인이라는 것을 확인했어요.',
    variants: [
      {
        phrase: 'trace a problem to its source',
        sentence: 'I traced the recurring fridge alarms to a loose sensor wire.',
        cue: '증상을 따라가며 원인까지 찾아낸 조사 과정을 담아요. to 뒤에 원인을 넣어요.',
      },
      {
        phrase: 'pinpoint the cause',
        sentence: 'I pinpointed a loose sensor wire as the cause of the recurring fridge alarms.',
        cue: '여러 가능성 중 정확히 무엇이 원인인지 특정한 점을 강조해요.',
      },
      {
        phrase: 'narrow a problem down to one component',
        sentence:
          'I narrowed the cause of the recurring fridge alarms down to a loose sensor wire.',
        cue: '설비 점검에서 고장 범위를 하나의 부품이나 지점까지 좁혔을 때 어울려요.',
      },
      {
        phrase: 'get to the bottom of a problem',
        sentence:
          'I got to the bottom of the recurring fridge alarms and found a loose sensor wire.',
        cue: '계속되던 문제를 끝까지 조사해 해명했다는 점을 구어체로 전해요.',
      },
    ],
  },
  {
    id: 'delivery-repair',
    aliases: ['영수증 서식 오류 수정', '날짜 표시 고치기'],
    title: '영수증 날짜 형식 바로잡기',
    situation:
      '영수증 템플릿이 월과 일을 거꾸로 표시해서, 날짜 서식을 고쳐 올바르게 나오게 했어요.',
    variants: [
      {
        phrase: 'correct a formatting error',
        sentence:
          'I corrected a formatting error in the receipt template that swapped the month and day.',
        cue: '무엇이 잘못되어 있었는지 오류의 종류를 명시해요.',
      },
      {
        phrase: 'fix a date format',
        sentence:
          'I fixed the date format in the receipt template so the month and day appeared in the right order.',
        cue: '팀 동료에게 문제와 해결 결과를 짧고 직접적으로 말해요.',
      },
      {
        phrase: 'amend a template',
        sentence: 'I amended the receipt template to put the month and day in the right order.',
        cue: '오류 자체보다 고쳐 쓴 문서나 양식을 목적어로 삼아요.',
      },
      {
        phrase: 'adjust the date settings',
        sentence:
          'I adjusted the date settings in the receipt template so the month and day appeared in the right order.',
        cue: '문서의 어느 설정을 손봤는지 밝혀서 같은 수정 작업을 구현 관점에서 설명해요.',
      },
    ],
  },
  {
    id: 'delivery-safeguard',
    aliases: ['중복 입력 방지', '송장 중복 등록 차단'],
    title: '중복 송장을 입력 단계에서 막기',
    situation:
      '같은 송장이 두 번 등록되는 일을 막으려고, 이미 사용한 송장 번호는 저장되지 않게 했어요.',
    variants: [
      {
        phrase: 'prevent duplicate entries',
        sentence:
          'I prevented duplicate invoice entries by making the form reject numbers already on file.',
        cue: '재발을 막은 결과를 앞세우고 by 뒤에 방법을 설명해요.',
      },
      {
        phrase: 'add a safeguard against duplicates',
        sentence:
          'I added a safeguard against duplicate invoices so the form would reject numbers already on file.',
        cue: '실수를 막도록 절차에 넣은 보호장치에 초점을 둬요.',
      },
      {
        phrase: 'block repeat submissions',
        sentence:
          'I blocked repeat invoice submissions by checking each invoice number before saving the entry.',
        cue: '중복 가능성을 알아차리는 데서 그치지 않고 실제 저장을 차단한 일을 말해요.',
      },
      {
        phrase: 'enforce a uniqueness rule',
        sentence:
          'I enforced a uniqueness rule on invoice numbers so the form could no longer save duplicates.',
        cue: '번호가 하나씩만 존재해야 한다는 시스템 규칙을 적용한 기술적 설명이에요.',
      },
    ],
  },
  {
    id: 'delivery-triage',
    aliases: ['배송 문의 분류', '긴급 건 우선 처리'],
    title: '배송 문의를 긴급도별로 나누기',
    situation:
      '아침 배송 문의를 분류하면서 오늘 배달이 끊기는 건을 단순 조회보다 먼저 처리하도록 배치했어요.',
    variants: [
      {
        phrase: 'triage incoming requests',
        sentence:
          'I triaged the morning delivery requests, putting same-day disruptions ahead of routine tracking questions.',
        cue: '접수된 건을 먼저 살펴 대응 순서를 정한 초기 분류 작업에 써요.',
      },
      {
        phrase: 'rank requests by urgency',
        sentence:
          'I ranked the morning requests by urgency so same-day delivery disruptions came before tracking questions.',
        cue: '어떤 기준으로 순위를 정했는지 by urgency로 드러내요.',
      },
      {
        phrase: 'sort a queue by priority',
        sentence:
          'I sorted the morning delivery queue by priority, with same-day disruptions above tracking questions.',
        cue: '업무 대기열에서 항목을 실제로 어떤 순서로 배열했는지 말해요.',
      },
      {
        phrase: 'move urgent cases to the front',
        sentence:
          'I moved the same-day delivery disruptions to the front of the morning queue ahead of tracking questions.',
        cue: '처리가 급한 건을 대기열 맨 앞으로 옮긴 구체적인 행동을 설명해요.',
      },
    ],
  },
  {
    id: 'delivery-handover',
    aliases: ['교대 인수인계', '미처리 업무 인계'],
    title: '다음 교대조에 미결 건 넘기기',
    situation: '내 교대가 끝날 때 미결 배송 세 건과 다음 조치 메모를 야간 담당자에게 넘겼어요.',
    variants: [
      {
        phrase: 'hand over open cases',
        sentence:
          'I handed over three open delivery cases to the night shift with notes on the next steps.',
        cue: '교대 시점에 미완료 건의 책임을 인계한 일을 표현해요.',
      },
      {
        phrase: 'pass outstanding work on to someone',
        sentence:
          'I passed the three outstanding delivery cases on to the night shift with a note on what to do next.',
        cue: '남은 일이 다음 담당자에게 이어졌음을 구어체로 전해요.',
      },
      {
        phrase: 'transfer responsibility for a case',
        sentence:
          'I transferred responsibility for three open delivery cases to the night shift and included next-step notes.',
        cue: '누가 앞으로 처리할 것인지, 책임 주체의 변경을 명시해요.',
      },
      {
        phrase: 'leave a case with the next shift',
        sentence:
          'I left the three open delivery cases with the night shift, along with notes on the next steps.',
        cue: '교대하면서 무엇을 누구 손에 맡기고 왔는지 자연스럽게 보고해요.',
      },
    ],
  },
  {
    id: 'delivery-backup',
    aliases: ['부재중 업무 대행', '휴가 백업 지정'],
    title: '휴가 중 승인 대행자 정하기',
    situation:
      '내가 자리를 비우는 금요일에도 환불이 처리되도록, 민지가 대신 승인하기로 미리 정했어요.',
    variants: [
      {
        phrase: 'arrange for someone to cover a task',
        sentence: 'I arranged for Minji to cover refund approvals while I was away on Friday.',
        cue: '빈자리를 메울 사람을 사전에 섭외했다는 점을 강조해요. for 뒤에 대신 일할 사람을, 이어서 to 뒤에 맡을 일을 말해요.',
      },
      {
        phrase: 'designate a backup approver',
        sentence:
          'I designated Minji as the backup approver for refunds during my absence on Friday.',
        cue: '예비 승인자라는 역할을 공식적으로 지정했을 때 써요.',
      },
      {
        phrase: 'delegate approval duties',
        sentence: 'I delegated my refund approval duties to Minji for the Friday I was away.',
        cue: '내가 가진 업무와 승인 권한을 다른 사람에게 맡긴 입장에서 말해요.',
      },
      {
        phrase: 'line someone up to fill in',
        sentence:
          'I lined Minji up to fill in for me on refund approvals while I was away on Friday.',
        cue: '대신 일해 줄 사람을 미리 구해 놓았다는 대화체예요. 누구를 대신했는지도 덧붙일 수 있어요.',
      },
    ],
  },
  {
    id: 'delivery-cutoff',
    aliases: ['주문 마감 시간 설정', '당일 출고 마감'],
    title: '당일 발송 접수 마감 정하기',
    situation:
      '창고가 제때 포장을 끝낼 수 있게, 당일 발송 주문은 오후 두 시까지만 받기로 정했어요.',
    variants: [
      {
        phrase: 'set a cutoff time',
        sentence:
          'I set a two o’clock cutoff for same-day orders so the warehouse could finish packing on time.',
        cue: '이 시각을 넘기면 접수 기준이 달라지는 경계를 정했다는 뜻이에요.',
      },
      {
        phrase: 'restrict same-day shipping to early orders',
        sentence:
          'I restricted same-day shipping to orders placed by two so the warehouse could finish packing on time.',
        cue: '당일 발송을 신청할 수 있는 시간대를 제한했다는 점에 초점을 둬요.',
      },
      {
        phrase: 'cut off same-day orders at a set time',
        sentence:
          'I set a rule cutting off same-day orders at two each afternoon so the warehouse could finish packing on time.',
        cue: '당일 발송할 주문을 더는 받지 않는 시점을 정했다는 말이에요.',
      },
      {
        phrase: 'introduce an order deadline',
        sentence:
          'I introduced a two o’clock deadline for same-day orders to give the warehouse enough packing time.',
        cue: '이전에는 없던 마감 시각을 업무 규칙으로 도입했을 때 써요.',
      },
    ],
  },
  {
    id: 'delivery-sequence',
    aliases: ['작업 순서 정하기', '선행 작업 배치'],
    title: '재고 검수 뒤에 라벨 인쇄 배치하기',
    situation:
      '수량이 확정된 뒤 라벨을 만들도록, 재고 검수를 먼저 하고 라벨 인쇄는 그다음에 하게 순서를 정했어요.',
    variants: [
      {
        phrase: 'sequence two tasks',
        sentence:
          'I sequenced the tasks so label printing followed the stock check and used the final count.',
        cue: '서로 연결된 두 업무의 실행 순서를 설계한 점을 말해요.',
      },
      {
        phrase: 'schedule one task after another',
        sentence:
          'I scheduled label printing after the stock check so the labels would reflect the final count.',
        cue: '일정에 어느 작업을 어느 작업 뒤에 뒀는지 설명해요.',
      },
      {
        phrase: 'make a check a prerequisite',
        sentence:
          'I made the stock check a prerequisite for label printing so we would use the final count.',
        cue: '선행 작업이 끝나야 다음 일이 가능하다는 조건을 강조해요. prerequisite for 뒤에 다음 작업이 와요.',
      },
      {
        phrase: 'put one step ahead of another',
        sentence: 'I put the stock check ahead of label printing so we could use the final count.',
        cue: '같은 작업 순서를 짧고 쉬운 말로 전달할 때 써요.',
      },
    ],
  },
  {
    id: 'delivery-reprioritize',
    aliases: ['우선순위 재조정', '급한 일 먼저 처리'],
    title: '이번 주 작업 순서 다시 정하기',
    situation:
      '금요일 시연을 준비하려고 이번 주 작업 순서를 바꿔, 색상 수정에 앞서 검색 오류부터 처리하게 했어요.',
    variants: [
      {
        phrase: 'reprioritize the workload',
        sentence:
          "I reprioritized the week's workload so we would fix search before adjusting colors for Friday's demo.",
        cue: '여러 업무의 상대적 중요도를 다시 판단해 순서를 바꿨다고 설명해요.',
      },
      {
        phrase: 'move a fix up the list',
        sentence:
          "I moved the search fix up the list, ahead of the color changes we had planned for Friday's demo.",
        cue: '목록에서 특정 일이 더 앞선 자리를 차지하게 됐다는 표현이에요.',
      },
      {
        phrase: 'put a fix first',
        sentence:
          "I put the search fix first and the color changes second as we prepared for Friday's demo.",
        cue: '우선순위를 팀에 정리해 줄 때 어떤 일을 먼저 할지 바로 말해요.',
      },
      {
        phrase: 'reorder a work queue',
        sentence:
          "I reordered our work queue for Friday's demo, placing the search fix ahead of the color changes.",
        cue: '업무 대기열의 순서를 직접 바꾼 조치를 담아요.',
      },
    ],
  },
  {
    id: 'delivery-backlog',
    aliases: ['밀린 업무 처리', '미처리 건 해소'],
    title: '밀린 교환 신청을 모두 처리하기',
    situation: '주말에 밀린 교환 신청 18건을 월요일 오후까지 하나도 남김없이 처리했어요.',
    variants: [
      {
        phrase: 'clear a backlog',
        sentence: 'I cleared the backlog of 18 weekend exchange requests by Monday afternoon.',
        cue: '누적된 일이 모두 없어졌다는 결과에 초점을 둬요.',
      },
      {
        phrase: 'work through pending requests',
        sentence:
          'I worked through all 18 pending exchange requests from the weekend by Monday afternoon.',
        cue: '밀려 있던 건들을 하나씩 처리한 과정을 강조해요.',
      },
      {
        phrase: 'catch up on outstanding requests',
        sentence:
          'I caught up on all 18 outstanding weekend exchange requests by Monday afternoon.',
        cue: '뒤처졌던 일이 다시 밀리지 않는 상태가 된 것을 내 관점에서 말해요.',
      },
      {
        phrase: 'bring a queue down to zero',
        sentence:
          'I brought the weekend exchange queue down from 18 requests to zero by Monday afternoon.',
        cue: '처리 전후 숫자로 업무량이 줄어든 성과를 보여 줘요.',
      },
    ],
  },
  {
    id: 'delivery-automate',
    aliases: ['이메일 자동 발송', '반복 업무 자동화'],
    title: '반복 안내 메일 자동화하기',
    situation:
      '담당자가 매번 보내던 수리 완료 메일을, 수리 상태를 완료로 바꾸면 자동 발송되도록 설정했어요.',
    variants: [
      {
        phrase: 'automate a notification',
        sentence:
          'I automated the repair notification so customers got an email as soon as a repair was marked complete.',
        cue: '반복적인 알림 발송 업무를 자동화한 성과를 먼저 말해요.',
      },
      {
        phrase: 'set up an email trigger',
        sentence:
          'I set up an email trigger that notified the customer when a repair was marked complete.',
        cue: '어떤 상태 변화가 발송을 시작하게 했는지 기술 담당자에게 설명해요.',
      },
      {
        phrase: 'configure an automatic alert',
        sentence:
          'I configured an automatic email alert for customers whose repairs had just been marked complete.',
        cue: '이미 있는 도구에서 알림 조건을 설정한 구현 작업에 초점을 둬요.',
      },
      {
        phrase: 'replace a manual step',
        sentence:
          'I replaced manual repair emails with a message sent automatically when a repair was marked complete.',
        cue: '기존 수작업을 먼저 말하고 with 뒤에 새 방식을 넣어 어떻게 대체했는지 설명해요.',
      },
    ],
  },
  {
    id: 'delivery-test',
    aliases: ['교체 장비 테스트', '스캐너 동작 검증'],
    title: '교체한 스캐너를 실물로 확인하기',
    situation:
      '교체 스캐너를 작업대에 돌려보내기 전, 실제 라벨 열 장을 모두 읽는지 시험해서 확인했어요.',
    variants: [
      {
        phrase: 'test a replacement unit',
        sentence:
          'I tested the replacement scanner on ten real labels before returning it to the workbench, and it read all ten.',
        cue: '교체한 장비를 먼저 말하고 on 뒤에 실제 시험에 쓴 물품을 넣어요.',
      },
      {
        phrase: 'verify that equipment works',
        sentence:
          'I verified that the replacement scanner could read all ten real labels before sending it back to the workbench.',
        cue: '직접 시험해 확인한 사실을 that절로 보고해요.',
      },
      {
        phrase: 'put equipment through its paces',
        sentence:
          'I put the replacement scanner through its paces with ten real labels, and it read every one before I returned it.',
        cue: '장비가 실사용 조건에서 제 역할을 하는지 시험해 봤다는 관용 표현이에요.',
      },
      {
        phrase: 'run a functional check',
        sentence:
          'I ran a functional check on the replacement scanner before returning it, confirming it read all ten real labels.',
        cue: '장비의 특정 기능을 점검했다는 작업 기록에 어울려요.',
      },
    ],
  },
  {
    id: 'delivery-monitor',
    aliases: ['시스템 전환 모니터링', '주문 누락 확인'],
    title: '전환 직후 첫 주문들 살펴보기',
    situation: '주문 시스템 전환 직후 한 시간 동안, 새 주문이 누락 없이 접수되는지 지켜봤어요.',
    variants: [
      {
        phrase: 'monitor incoming orders',
        sentence:
          'I monitored incoming orders for the first hour after the switch to check that none went missing.',
        cue: '정해진 시간 동안 들어오는 주문 흐름을 계속 관찰했다는 표현이에요.',
      },
      {
        phrase: 'keep an eye on new orders',
        sentence:
          'I kept an eye on new orders for an hour after the switch to make sure none slipped through the cracks.',
        cue: '지속해서 주의를 기울였다고 동료에게 편하게 말해요.',
      },
      {
        phrase: 'watch for missing orders',
        sentence: 'I watched for missing orders during the first hour on the new system.',
        cue: '찾으려던 이상 징후를 for 뒤에 넣어 어떤 문제에 주목했는지 말해요.',
      },
      {
        phrase: 'track orders as they come in',
        sentence:
          'I tracked orders as they came in for the first hour after the switch to make sure each one was recorded.',
        cue: '들어오는 개별 주문이 제대로 접수되는지 따라가며 확인한 점을 강조해요.',
      },
    ],
  },
  {
    id: 'delivery-reroute',
    aliases: ['납품 경로 변경', '차량 우회 안내'],
    title: '공사 중인 입구 대신 다른 입구로 안내하기',
    situation: '창고 북문이 공사로 닫혀서, 그날 오는 납품 차량을 모두 동문으로 안내했어요.',
    variants: [
      {
        phrase: 'reroute deliveries',
        sentence:
          'I rerouted the day’s deliveries to the east gate because the north gate was closed for repairs.',
        cue: '원래 계획된 물류 경로를 다른 경로로 바꾼 운영 조치에 써요.',
      },
      {
        phrase: 'redirect drivers to another entrance',
        sentence:
          'I redirected the day’s delivery drivers to the east gate while the north gate was closed for repairs.',
        cue: '안내를 받고 방향을 바꾼 사람들을 목적어로 삼아요.',
      },
      {
        phrase: 'divert traffic away from an entrance',
        sentence:
          'I diverted delivery traffic away from the closed north gate and through the east gate during the repairs.',
        cue: '어느 구역을 피해서 흐름을 돌렸는지 away from으로 밝혀요.',
      },
      {
        phrase: 'send deliveries through another gate',
        sentence:
          'I sent all the day’s deliveries through the east gate while the north gate was closed for repairs.',
        cue: '차량이 실제로 통과하게 한 곳을 through 뒤에 넣어 간단히 설명해요.',
      },
    ],
  },
  {
    id: 'delivery-retire',
    aliases: ['예전 양식 폐지', '종이 주문서 종료'],
    title: '기존 종이 주문서 사용 종료하기',
    situation:
      '모든 지점에서 새 전자 주문서를 쓰기 시작한 뒤, 기존 종이 주문서는 더 이상 받지 않게 했어요.',
    variants: [
      {
        phrase: 'retire an old form',
        sentence:
          'I retired the paper order form once every branch was using the new electronic one.',
        cue: '기존 양식의 사용 수명이 끝나 공식적으로 물러났다는 표현이에요.',
      },
      {
        phrase: 'discontinue use of a form',
        sentence:
          'I discontinued use of the paper order form after every branch switched to electronic orders.',
        cue: '운영 방침이나 공지에서 사용 중단을 격식 있게 설명해요.',
      },
      {
        phrase: 'stop accepting paper orders',
        sentence:
          'I stopped accepting paper orders once all the branches were submitting them electronically.',
        cue: '전환 뒤 접수 창구에서 취한 행동을 일상적인 말로 전해요.',
      },
      {
        phrase: 'take a form out of circulation',
        sentence:
          'I took the paper order form out of circulation once every branch had moved to the electronic version.',
        cue: '예전 양식이 현장에서 더는 돌거나 쓰이지 않도록 한 점을 강조해요.',
      },
    ],
  },
];
