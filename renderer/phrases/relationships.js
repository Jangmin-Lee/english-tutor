function group(category, title, context, lines) {
  const phrases = lines
    .trim()
    .split('\n')
    .map(line => line.split('|'));
  return { category, title, context, phrases };
}

export default [
  group(
    '고객 응대',
    '첫 문의의 핵심 파악하기',
    '처음 연락한 고객의 상황을 듣고 필요한 도움을 좁힐 때 씁니다.',
    `
What were you hoping to do when this came up?|이 문제가 생겼을 때 원래 무엇을 하려고 하셨나요?
Could you walk me through what you saw?|어떤 화면을 보셨는지 순서대로 말씀해 주시겠어요?
Let me make sure I've understood your question.|질문을 제대로 이해했는지 확인해 볼게요.
Is this your first time using this feature?|이 기능을 처음 사용하시나요?
Which part of the process feels unclear?|진행 과정 중 어느 부분이 명확하지 않으신가요?
You can describe it in your own words.|편한 말로 설명해 주셔도 됩니다.
What happened just before the message appeared?|메시지가 뜨기 직전에 어떤 일이 있었나요?
Does this affect your whole team or just your account?|팀 전체에서 겪는 문제인가요, 아니면 고객님 계정에서만 발생하나요?
I can help you narrow that down.|원인을 좁혀 볼 수 있도록 도와드릴게요.
Would it be easier to show me a screenshot?|화면을 캡처해서 보여주시는 편이 더 쉬울까요?
Please hide any personal details before sharing it.|보내시기 전에 개인 정보는 가려 주세요.
Do you remember roughly when it started?|대략 언제부터 그랬는지 기억하시나요?
How is this affecting your work today?|오늘 하시는 업무에 어떤 영향이 있나요?
It sounds like getting access back is your first priority.|우선 이용 권한을 되찾는 게 가장 급하시군요.
Have I missed anything important so far?|지금까지 제가 놓친 중요한 부분이 있을까요?
I'll take a moment to read your earlier messages.|먼저 이전에 보내신 내용을 잠깐 읽어 볼게요.
You won't need to repeat the whole story.|처음부터 다시 설명하지 않으셔도 됩니다.
Which order is your question about?|어느 주문에 관한 문의인가요?
Are you contacting us on someone else's behalf?|다른 분을 대신해 연락하셨나요?
Let's start with the part that's holding you up.|지금 진행을 막고 있는 부분부터 살펴보죠.
`,
  ),
  group(
    '고객 응대',
    '장애를 겪은 고객 안심시키기',
    '서비스가 중단되어 고객의 업무에 차질이 생겼을 때 씁니다.',
    `
I can see why losing access during a shift is frustrating.|근무 중에 접속이 끊겨 답답하셨겠어요.
Our team is looking into the interruption now.|지금 담당 팀이 서비스 중단 원인을 확인하고 있습니다.
We don't have a confirmed recovery time yet.|아직 복구 시간이 확정되지 않았습니다.
I'll share an update even if there's no change.|상황이 그대로여도 진행 내용을 알려드릴게요.
The status page will show the latest confirmed information.|서비스 상태 페이지에서 가장 최근에 확인된 내용을 보실 수 있습니다.
Please leave the pending request as it is for now.|처리 대기 중인 요청은 우선 그대로 두세요.
Sending it again could create a second order.|다시 보내시면 주문이 중복될 수 있습니다.
We can still take urgent requests by phone.|급한 요청은 지금도 전화로 접수해 드릴 수 있습니다.
Would that temporary option work for your team?|그 임시 방법으로 팀 업무를 진행하실 수 있을까요?
I'll flag that your dispatch window is closing.|출고 마감이 임박했다는 점을 담당자에게 전달하겠습니다.
You're on the list for recovery updates.|복구 소식을 받으실 수 있도록 등록했습니다.
We've restored access for some customers.|일부 고객의 접속이 복구됐습니다.
Could you try opening the dashboard again?|대시보드를 다시 열어 보시겠어요?
Your report helps us check what's still affected.|말씀해 주신 내용이 아직 영향을 받는 부분을 확인하는 데 도움이 됩니다.
We're checking whether any entries need to be submitted again.|다시 제출해야 하는 항목이 있는지 확인 중입니다.
I don't want to guess at what caused this.|지금 단계에서 원인을 추측해 말씀드리기는 어렵습니다.
We'll send a summary once the investigation is complete.|조사가 끝나면 결과를 정리해 보내드리겠습니다.
Has service returned to normal on your end?|고객님 쪽에서도 서비스가 정상으로 돌아왔나요?
I'll keep this case open until you've checked.|직접 확인하실 때까지 이 문의는 열어 두겠습니다.
Thank you for telling us about the impact on your customers.|이번 일로 고객사에서 겪은 영향까지 알려 주셔서 감사합니다.
`,
  ),
  group(
    '고객 응대',
    '결제 내역 풀어서 설명하기',
    '예상과 다른 청구 금액을 항목별로 확인할 때 씁니다.',
    `
Let's compare the invoice with your original quote.|청구서와 처음 받으신 견적서를 함께 비교해 보겠습니다.
Which charge would you like me to explain first?|어떤 청구 항목부터 설명해 드릴까요?
The service dates are listed below the description.|서비스 이용 기간은 항목 설명 아래에 적혀 있습니다.
That line covers the extra seats added midmonth.|그 항목은 월 중간에 추가한 사용자 계정에 대한 요금입니다.
The discount appears as a separate credit.|할인액은 별도의 차감 항목으로 표시됩니다.
Your first bill covers only part of a billing cycle.|첫 청구서에는 한 청구 주기 중 일부 기간만 반영됩니다.
The tax is calculated after the discount is applied.|세금은 할인 후 금액을 기준으로 계산됩니다.
This is an authorization hold, not a settled charge.|이 금액은 결제가 확정된 요금이 아니라 임시 승인 금액입니다.
I can send an itemized statement to your billing contact.|청구 담당자에게 항목별 내역서를 보내드릴 수 있습니다.
Which email address should receive future invoices?|앞으로 청구서를 어느 이메일 주소로 보내드릴까요?
Your payment and our reminder appear to have crossed.|입금하신 시점과 저희가 안내를 보낸 시점이 엇갈린 것 같습니다.
I'll check whether the payment was applied to a different invoice.|다른 청구서에 입금 처리가 됐는지 확인하겠습니다.
The reference number will help us trace the transfer.|참조 번호를 알려 주시면 송금 건을 찾는 데 도움이 됩니다.
There's no need to send your full card number.|카드 번호 전체를 보내실 필요는 없습니다.
Would a copy in your company name help?|회사 명의로 된 사본이 필요하신가요?
The revised invoice replaces the one we sent yesterday.|수정 청구서가 어제 보낸 청구서를 대체합니다.
The balance shown here includes an earlier unpaid amount.|여기에 표시된 잔액에는 이전 미납액이 포함돼 있습니다.
I'll ask billing to confirm the exchange rate used.|정산 담당자에게 적용 환율을 확인해 달라고 하겠습니다.
You can download the receipt from your payment history.|결제 내역에서 영수증을 내려받으실 수 있습니다.
Does the total now match what you expected?|이제 합계가 예상하신 금액과 일치하나요?
`,
  ),
  group(
    '고객 응대',
    '배송 지연과 대안 안내하기',
    '도착 예정일이 밀렸을 때 고객의 일정에 맞는 선택지를 제시합니다.',
    `
Your order has left our warehouse.|주문하신 물건은 저희 창고에서 출발했습니다.
The tracking page hasn't picked up the latest scan yet.|배송 조회 페이지에 최근 스캔 기록이 아직 반영되지 않았습니다.
When do you need the shipment on site?|언제까지 현장에 물건을 받으셔야 하나요?
We can split the shipment if the first items are urgent.|일부 품목이 급하시면 나눠서 보내드릴 수 있습니다.
Would pickup be an option for your team?|팀에서 직접 수령하는 방법도 가능하실까요?
I'll check the cutoff for a change of address.|배송지를 언제까지 변경할 수 있는지 확인하겠습니다.
The delivery estimate is in local time.|배송 예정 시각은 현지 시간 기준입니다.
Does someone need to sign for the package?|물건을 받을 때 수령인 서명이 필요한가요?
Please let us know if the loading entrance has changed.|하역장 입구가 바뀌었다면 알려 주세요.
The carrier needs a contact number for the receiving desk.|운송사에서 수령처의 연락처를 요청했습니다.
We missed the dispatch date we originally gave you.|처음 안내드린 출고일을 지키지 못했습니다.
I'll confirm availability before offering a replacement.|대체품을 제안드리기 전에 재고부터 확인하겠습니다.
The smaller size can ship today if that suits you.|작은 사이즈도 괜찮으시다면 오늘 출고할 수 있습니다.
Would you prefer to wait for the full order?|주문 전체가 준비될 때까지 기다리시겠어요?
We'll keep the original shipping rate for the split delivery.|물건을 나눠 보내도 배송비는 처음 안내드린 그대로입니다.
We can hold the parcel until your office reopens.|사무실이 다시 열 때까지 물건을 보관할 수 있습니다.
I'll get written confirmation from the carrier.|운송사에서 서면 확인을 받아 보겠습니다.
The next tracking update should show the local depot.|다음 배송 조회 기록에는 지역 물류 거점이 표시될 예정입니다.
Please report any damage before discarding the packaging.|포장을 버리기 전에 파손된 부분을 알려 주세요.
Did everything arrive in time for your event?|행사 전에 물건이 모두 도착했나요?
`,
  ),
  group(
    '고객 응대',
    '교환과 반품 접수하기',
    '고객의 요청을 확인하고 회수부터 대체품 수령까지 안내합니다.',
    `
Would you like a replacement or a refund?|교환과 환불 중 어느 쪽을 원하시나요?
What condition was the item in when it arrived?|받으셨을 때 물건 상태가 어땠나요?
A photo of the label will help us identify the batch.|라벨 사진이 있으면 생산 배치를 확인할 수 있습니다.
You can use the same box for the return.|반품하실 때 받으신 상자를 사용하셔도 됩니다.
Please remove the old shipping label from the box.|상자에 붙은 기존 운송장은 제거해 주세요.
I'll send you a prepaid return label.|반송 비용이 이미 결제된 운송장을 보내드리겠습니다.
Would you rather schedule a pickup or use a drop-off point?|방문 수거를 예약할까요, 아니면 접수처에 직접 맡기시겠어요?
The pickup window is wider than the delivery window.|수거 예정 시간대는 배송 때보다 범위가 넓습니다.
Please include the accessories that came with it.|처음에 함께 받으신 부속품도 넣어 주세요.
Keep a copy of the drop-off receipt.|반품 접수 영수증 사본을 보관해 주세요.
We'll inspect the item when it reaches the warehouse.|창고에 도착하면 제품 상태를 확인합니다.
Is it the same model you'd like us to send?|같은 모델로 보내드리면 될까요?
The replacement will have its own tracking number.|교환품에는 별도의 배송 조회 번호가 부여됩니다.
I'll check whether the exchange affects your warranty.|교환 시 보증 조건이 달라지는지 확인하겠습니다.
We can return the funds to the original payment method.|처음 결제하신 수단으로 환불해 드릴 수 있습니다.
Your bank may take a few days to display the refund.|은행 내역에 환불이 표시되기까지 며칠 걸릴 수 있습니다.
A store credit would be available immediately.|스토어 적립금으로 받으시면 바로 사용하실 수 있습니다.
Is there anything you need to retrieve from the device first?|기기를 보내기 전에 따로 옮겨 두셔야 할 자료가 있나요?
I've updated the return reason in your case.|반품 접수 건에 사유를 수정해 두었습니다.
Your exchange is complete now that the replacement has arrived.|교환품이 도착해 교환 절차가 마무리됐습니다.
`,
  ),
  group(
    '고객 응대',
    '불만을 듣고 관계 회복하기',
    '기대와 다른 경험을 한 고객에게 상황을 인정하고 후속 조치를 약속합니다.',
    `
You were expecting a call back, and we missed it.|다시 연락드리기로 했는데 그 약속을 지키지 못했습니다.
I'd like to hear what happened from your perspective.|고객님 입장에서 어떤 일이 있었는지 듣고 싶습니다.
I understand you've already contacted us more than once.|이미 여러 차례 연락하셨다는 점 알고 있습니다.
You should have received a clearer explanation.|더 명확한 설명을 받으셨어야 했습니다.
I'm sorry you had to rearrange your day.|이 일로 하루 일정을 바꾸셔야 했다니 죄송합니다.
Let me check what we promised in writing.|저희가 서면으로 어떤 약속을 드렸는지 확인해 보겠습니다.
What outcome would feel fair to you?|어떻게 처리해 드려야 합당하다고 느끼실까요?
I can take responsibility for following this through.|이 일이 마무리될 때까지 제가 담당하겠습니다.
I need approval before I can offer compensation.|보상안을 제시하려면 먼저 승인을 받아야 합니다.
Would you be comfortable speaking with my supervisor?|제 상급자와 직접 이야기해 보셔도 괜찮을까요?
I'll brief her before I transfer the call.|전화를 연결하기 전에 제가 먼저 상황을 설명하겠습니다.
I want to be clear about what I can fix today.|오늘 제가 처리할 수 있는 범위를 분명히 말씀드리고 싶습니다.
I hear that the missed deadline matters more than the fee.|비용보다 기한을 놓친 일이 더 큰 문제라는 말씀이시군요.
I'll document your concern in your own words.|말씀하신 우려를 고객님 표현 그대로 기록하겠습니다.
May I call you back once I've spoken to the branch?|지점과 통화한 뒤 다시 전화드려도 될까요?
We gave you conflicting advice on those two calls.|두 번의 통화에서 저희가 서로 다른 안내를 드렸습니다.
Here's what we've changed since your report.|문의해 주신 뒤 저희가 바꾼 내용을 말씀드리겠습니다.
Would a written response help you brief your manager?|상사에게 보고하실 수 있게 서면으로 회신해 드릴까요?
I'll make sure you have a direct contact for follow-up.|후속 문의를 하실 수 있도록 담당자 직통 연락처를 드리겠습니다.
How has the arrangement worked for you so far?|지금까지 합의한 방식으로 진행해 보시니 어떠신가요?
`,
  ),
  group(
    '고객 응대',
    '신규 고객 첫 사용 돕기',
    '고객이 서비스를 도입하고 첫 작업을 직접 끝낼 수 있게 안내합니다.',
    `
What would count as a successful first week for you?|첫 주에 어떤 결과를 얻으면 잘 시작했다고 느끼실까요?
Let's set up the one workflow you'll use most.|가장 자주 쓰실 작업 흐름 하나부터 설정해 보죠.
Who will manage access on your side?|고객사에서는 누가 이용 권한을 관리하시나요?
You can invite the rest of the team later.|나머지 팀원들은 나중에 초대하셔도 됩니다.
Would you like to use a sample file for the walkthrough?|사용 과정을 살펴볼 때 예시 파일을 사용해 볼까요?
I'll talk you through it while you share your screen.|화면을 공유해 주시면 제가 말로 안내해 드리겠습니다.
Take your time with this step.|이 단계는 천천히 진행하셔도 됩니다.
Try creating one entry yourself.|직접 항목을 하나 만들어 보세요.
Where would you expect to find the saved item?|저장한 항목은 어디에 있을 거라고 예상하시나요?
That's the same view your colleagues will see.|동료분들도 바로 그 화면을 보게 됩니다.
You can undo that change before you publish.|게시 전에는 방금 변경한 내용을 되돌릴 수 있습니다.
Shall we pause here so you can take notes?|메모하실 수 있게 여기서 잠시 멈출까요?
Which part should I demonstrate again?|어느 부분을 다시 보여드릴까요?
I'll send a checklist tailored to your setup.|지금 설정하신 환경에 맞는 체크리스트를 보내드릴게요.
There's a short guide for occasional users.|가끔 사용하는 분들을 위한 짧은 안내서도 있습니다.
Could someone on your team try this without my help?|팀원 한 분이 제 도움 없이 직접 해 보실 수 있을까요?
We'll schedule training around your busiest hours.|가장 바쁜 시간대를 피해 교육 일정을 잡겠습니다.
What questions came up during your first run?|처음 직접 해 보실 때 어떤 질문이 생기셨나요?
Let's agree on who handles onboarding for future hires.|앞으로 새로 합류하는 분들의 사용 안내를 누가 맡을지 정해 두죠.
You're ready to run this with live data.|이제 실제 데이터로 진행하실 준비가 됐습니다.
`,
  ),
  group(
    '고객 응대',
    '요청 범위와 서비스 한계 설명하기',
    '고객이 현재 제공 범위를 벗어난 기능이나 지원을 요청할 때 씁니다.',
    `
That option isn't included in your current plan.|그 옵션은 현재 이용 중인 요금제에 포함되어 있지 않습니다.
Let me check the terms that apply to your account.|고객님 계정에 적용되는 조건을 확인해 보겠습니다.
Is the deadline driving the request, or is it a standing requirement?|이번 요청은 마감 때문에 생긴 건가요, 아니면 상시 필요한 조건인가요?
We can export the data in a standard format.|표준 형식으로 데이터를 내보낼 수 있습니다.
The layout would need to be adjusted on your side.|서식은 고객사 쪽에서 조정하셔야 합니다.
That kind of customization requires a separate estimate.|그러한 맞춤 작업은 별도 견적이 필요합니다.
I can't give you a release date for that feature yet.|그 기능의 출시일은 아직 말씀드리기 어렵습니다.
May I share your use case with our product team?|말씀하신 사용 사례를 저희 제품팀에 전달해도 될까요?
How often would your team use that capability?|그 기능이 있다면 팀에서 얼마나 자주 사용하실까요?
There's a manual way to achieve the same result.|수동으로 같은 결과를 얻는 방법이 있습니다.
Would the extra steps be practical at your volume?|고객님의 처리량을 고려해도 절차를 더 거치는 방식이 가능할까요?
Our support hours are shown in your contract.|지원 가능 시간은 계약서에 명시되어 있습니다.
We can arrange after-hours cover for a planned event.|예정된 행사를 위해 업무 시간 외 지원을 별도로 정할 수 있습니다.
Changes to account ownership need written approval.|계정 소유자를 변경하려면 서면 승인이 필요합니다.
I can show you where the administrator submits that request.|관리자가 해당 요청을 제출하는 위치를 알려드릴 수 있습니다.
Your subscription will continue to work as it does now.|현재 구독은 지금처럼 계속 이용하실 수 있습니다.
Signing up for updates won't change your plan.|소식 받기를 신청해도 요금제는 바뀌지 않습니다.
I'll separate what's available today from what's still under review.|지금 이용할 수 있는 항목과 아직 검토 중인 항목을 구분해 드리겠습니다.
Can we revisit this once your usage figures are in?|사용량 수치가 나오면 다시 논의해 볼까요?
I'll put the options in writing so you can compare them.|비교해 보실 수 있도록 선택지를 글로 정리해 드리겠습니다.
`,
  ),
  group(
    '고객 응대',
    '지원 건을 다른 담당자에게 연결하기',
    '전문 담당자에게 고객의 문의를 맥락과 함께 넘길 때 씁니다.',
    `
Our specialist is best placed to answer that question.|그 질문은 저희 전문 담당자가 가장 정확히 답변드릴 수 있습니다.
May I put you on a brief hold while I reach them?|담당자에게 연락하는 동안 잠시 기다려 주시겠어요?
Would you prefer a callback to waiting on hold?|연결을 기다리시는 대신 다시 전화를 드릴까요?
What time zone should we use for the callback?|다시 전화드릴 때 어느 시간대를 기준으로 할까요?
I've added your screenshots to the case.|문의 기록에 보내주신 화면 캡처를 첨부했습니다.
The specialist can see the troubleshooting steps we tried.|전문 담당자가 이미 시도한 조치들을 볼 수 있습니다.
Please quote this case number if you call again.|다시 전화하실 때 이 접수 번호를 말씀해 주세요.
You'll receive a message when an engineer takes the case.|엔지니어에게 배정되면 메시지를 받으실 겁니다.
Your usual contact will stay copied on the thread.|기존 담당자도 계속 이메일 참조에 포함하겠습니다.
I'm bringing in a colleague who handles regional deliveries.|지역 배송을 담당하는 동료를 이 문의에 연결하겠습니다.
I'll introduce you both by email this afternoon.|오늘 오후 이메일로 두 분을 연결해 드리겠습니다.
Who else should receive the handover notes?|인계 내용을 또 누구에게 보내드리면 될까요?
The next response may come from our partner's address.|다음 답변은 협력사 이메일 주소에서 올 수 있습니다.
Can I pass your preferred contact details to them?|선호하시는 연락처를 그쪽에 전달해도 될까요?
I've marked the access issue as the immediate priority.|접속 문제를 우선 처리해야 할 항목으로 표시했습니다.
You'll still have one point of contact for updates.|진행 상황은 계속 한 담당자를 통해 안내받으실 겁니다.
Please reply in this thread to keep the case together.|문의 내역이 한곳에 모이도록 이 대화에 답장을 남겨 주세요.
I'll check in with the new owner tomorrow.|내일 새 담당자에게 진행 상황을 확인하겠습니다.
Has the specialist been in touch with you directly?|전문 담당자가 고객님께 직접 연락드렸나요?
I can reopen the case under the same reference.|같은 접수 번호로 문의를 다시 열 수 있습니다.
`,
  ),
  group(
    '고객 응대',
    '사용 후 의견을 구체적으로 듣기',
    '지원이나 시범 사용이 끝난 뒤 고객 경험을 다음 개선에 연결합니다.',
    `
How did the first week compare with your expectations?|첫 주에 사용해 보니 기대하셨던 것과 비교해 어떠셨나요?
Was there a point where you nearly gave up?|중간에 거의 포기할 뻔한 순간이 있었나요?
Could you give me an example from your last shift?|지난 근무 중에 겪은 예를 하나 들어 주시겠어요?
What did you have to work around?|어떤 부분에서 다른 방법을 찾아야 하셨나요?
Did anything take longer than it should have?|예상보다 오래 걸린 일이 있었나요?
Which part saved your team the most time?|어느 부분에서 팀의 시간을 가장 많이 절약했나요?
Who else used the new process directly?|새 절차를 직접 사용한 분은 또 누구인가요?
What were people doing before they switched?|전환하기 전에는 그 일을 어떤 방식으로 하셨나요?
May I follow up with the person who handles that task?|그 작업을 맡는 분에게 추가로 연락해도 될까요?
What would have made the instructions easier to follow?|안내가 어떻게 달라졌다면 더 쉽게 따라 할 수 있었을까요?
I'll record that as a request for clearer labels.|항목 이름을 더 명확하게 해 달라는 요청으로 기록하겠습니다.
Is this an occasional inconvenience or a daily obstacle?|가끔 불편한 정도인가요, 아니면 매일 업무를 막는 문제인가요?
How do you decide whether a rollout has gone well?|도입이 잘됐는지는 어떤 기준으로 판단하시나요?
Would you be open to testing a revised version?|수정된 버전을 시험해 보실 의향이 있으신가요?
We'd like your permission before using that quote.|말씀하신 내용을 인용하기 전에 허락을 구하고 싶습니다.
You can leave the survey anonymous.|설문에는 이름을 남기지 않으셔도 됩니다.
Is there a question we should have asked?|저희가 꼭 물어봤어야 할 질문이 있을까요?
I'll send you the change log when the update goes live.|업데이트가 적용되면 변경 내역을 보내드리겠습니다.
Did our follow-up address the original concern?|저희 후속 조치로 처음 우려하신 점이 해결됐나요?
Thank you for making time to show us your workflow.|시간을 내어 실제 업무 과정을 보여 주셔서 감사합니다.
`,
  ),
  group(
    '영업·협상',
    '첫 상담에서 구매 배경 듣기',
    '제품을 소개하기 전에 고객이 왜 지금 구매를 검토하는지 알아봅니다.',
    `
What prompted you to look at alternatives now?|지금 다른 선택지를 알아보게 된 계기가 무엇인가요?
How are you handling this today?|지금은 이 일을 어떻게 처리하고 계시나요?
Where does the current process break down most often?|지금 절차에서는 주로 어디서 문제가 생기나요?
Who feels the impact first when something slips?|일정이 밀리면 누가 가장 먼저 영향을 받나요?
What have you already tried to improve it?|개선하기 위해 이미 시도하신 방법이 있을까요?
What would you keep from the current setup?|지금 방식에서 그대로 유지하고 싶은 부분은 무엇인가요?
Is this a new initiative or part of a larger change?|새로 시작하는 일인가요, 아니면 더 큰 변화의 일부인가요?
How much time does your team spend on this in a typical week?|보통 일주일에 팀에서 이 일에 얼마나 시간을 쓰나요?
Who would use the solution day to day?|실제로 매일 사용하게 될 분들은 누구인가요?
What would those users notice first if this worked well?|잘 도입되면 사용자들이 가장 먼저 어떤 변화를 느낄까요?
Is there a date you're working back from?|어느 날짜를 기준으로 역산해 일정을 짜고 계시나요?
Which requirement would rule a vendor out immediately?|충족하지 못하면 공급사를 바로 제외할 조건은 무엇인가요?
What would make a change too disruptive right now?|지금 방식을 바꾸면 어떤 점이 업무에 큰 차질을 줄까요?
Has your team set aside funds for this already?|이 일을 위해 팀에서 이미 예산을 마련하셨나요?
What would a compelling business case need to show?|설득력 있는 도입 제안이 되려면 무엇을 보여줘야 할까요?
Who needs to be involved before you can move forward?|추진을 결정하기 전에 누가 논의에 참여해야 할까요?
Would it help to hear how a similar team approached this?|비슷한 팀이 어떻게 접근했는지 들으시면 도움이 될까요?
Let me reflect back the two priorities I heard.|제가 들은 두 가지 우선순위를 다시 짚어 보겠습니다.
How would you rank speed against ease of maintenance?|속도와 유지보수 편의성 중 어느 쪽이 더 중요한가요?
What would make our next conversation worthwhile for you?|다음 대화에서 무엇을 다루면 시간을 들일 가치가 있을까요?
`,
  ),
  group(
    '영업·협상',
    '고객 업무에 맞춰 시연하기',
    '기능 목록을 읽어 주는 대신 사용자의 평소 업무를 따라 시연합니다.',
    `
I'll use the handoff you described as our example.|말씀하신 인계 과정을 예로 들어 보여드리겠습니다.
Which user's view would you like to see first?|어느 사용자의 화면부터 보고 싶으신가요?
Imagine a request comes in just before your shift ends.|근무가 끝나기 직전에 요청이 하나 들어왔다고 가정해 보세요.
Notice where the next owner gets notified.|다음 담당자에게 어디에서 알림이 뜨는지 봐 주세요.
Is that close to how your team actually works?|실제 팀 업무 방식과 비슷한가요?
Let's skip the features your team wouldn't use.|팀에서 쓰지 않으실 기능은 건너뛰겠습니다.
Here's the part you mentioned was difficult to track.|여기가 추적하기 어렵다고 말씀하신 부분입니다.
You can follow the same item from intake to approval.|접수부터 승인까지 같은 항목의 진행을 따라갈 수 있습니다.
Would you like me to talk you through it while you try it?|직접 해 보시는 동안 제가 단계별로 안내해 드릴까요?
What looks unfamiliar in this view?|이 화면에서 낯설게 보이는 부분이 있나요?
The sample figures are there just to show the workflow.|예시 수치는 작업 과정을 보여드리기 위한 것입니다.
This setting controls who can see the draft.|이 설정으로 초안을 볼 수 있는 사람을 정합니다.
Let me show you what happens when approval is delayed.|승인이 늦어지면 어떻게 되는지 보여드리겠습니다.
How would that fit into your weekly review?|이 기능을 주간 검토에 어떻게 활용할 수 있을까요?
The mobile view has a shorter form for field staff.|모바일 화면에는 현장 직원을 위한 간소한 양식이 있습니다.
I can run the demo again using your terminology.|고객사에서 쓰는 용어로 바꿔 다시 시연해 드릴 수 있습니다.
That report needs an extra configuration step.|그 보고서는 추가 설정이 한 단계 필요합니다.
I'll confirm the integration details after the demo.|연동에 관한 세부 사항은 시연이 끝난 뒤 확인하겠습니다.
Which screen would you want your manager to see?|관리자에게 꼭 보여주고 싶은 화면은 어느 것인가요?
Have we covered the workflow you came to evaluate?|오늘 확인하려고 하신 업무 흐름을 모두 살펴봤나요?
`,
  ),
  group(
    '영업·협상',
    '제안서의 가격 구조 설명하기',
    '가격을 좌우하는 조건과 견적에 포함되는 내용을 구매자와 확인합니다.',
    `
The quote separates the setup fee from the recurring charge.|견적에는 초기 설정비와 정기 이용료가 나뉘어 있습니다.
Pricing depends on active users during the billing period.|가격은 청구 기간의 활성 사용자 수에 따라 달라집니다.
The base package covers the locations you listed.|기본 상품으로 말씀해 주신 사업장을 모두 지원할 수 있습니다.
Training is optional and priced separately.|교육은 선택 사항이며 별도 요금이 적용됩니다.
I've kept the assumptions visible on the first page.|견적 산정에 쓴 전제는 첫 페이지에 정리해 두었습니다.
The estimate assumes your current transaction volume.|현재 거래량이 유지된다는 전제로 산정한 금액입니다.
Would a monthly breakdown make the comparison easier?|비용을 월별로 나누면 비교하시기 쉬울까요?
There is no charge for read-only access under this plan.|이 요금제에서는 조회 전용 이용에 요금이 붙지 않습니다.
The lower tier limits the number of shared workspaces.|하위 요금제에는 공동 작업 공간 수에 제한이 있습니다.
At what volume does the higher tier become economical for you?|어느 정도 물량부터 상위 요금제가 경제적일까요?
I'll list any one-time costs alongside the total.|총액과 함께 일회성 비용도 항목별로 적겠습니다.
The implementation fee covers the initial data migration.|구축비에는 초기 데이터 이전이 포함됩니다.
Renewal pricing is set out in the final section.|갱신 시 가격은 마지막 부분에 명시되어 있습니다.
Would you like a version that excludes optional services?|선택 서비스를 제외한 견적도 받아 보시겠어요?
The pilot payment can be credited toward the full rollout.|전면 도입 시 시범 운영 비용을 도입 비용에서 차감할 수 있습니다.
Let's check the currency before you circulate the quote.|견적서를 내부에 돌리기 전에 표시 통화를 확인하죠.
This figure is before any applicable taxes.|이 금액은 해당 세금을 더하기 전의 금액입니다.
The price is valid through the date shown at the top.|상단에 적힌 날짜까지 이 가격이 유효합니다.
Which cost assumptions should we stress-test together?|어떤 비용 전제가 바뀌면 결과가 달라질지 함께 따져 볼까요?
I'll send an editable worksheet for your internal review.|내부 검토에 쓰실 수 있도록 편집 가능한 계산표를 보내드리겠습니다.
`,
  ),
  group(
    '영업·협상',
    '가격 이의와 예산 차이 좁히기',
    '견적이 예산을 넘는다는 반응을 받고 서로 조정할 여지를 찾습니다.',
    `
When you say it's expensive, what are you comparing it with?|비싸다고 하실 때 어떤 대상을 기준으로 비교하신 건가요?
Is the total cost the concern, or the upfront payment?|총비용이 부담되시나요, 아니면 초기 납부액이 부담되시나요?
Which elements feel hard to justify internally?|어떤 항목이 내부적으로 비용을 설명하기 어려우신가요?
We could phase the rollout to spread the initial spend.|단계적으로 도입해 초기 지출을 나눌 수 있습니다.
What budget range has already been approved?|이미 승인된 예산 범위는 어느 정도인가요?
I'd rather adjust the scope than overpromise on delivery.|무리하게 납품을 약속하기보다는 범위를 조정하고 싶습니다.
Removing the workshop would bring the quote down.|워크숍을 제외하면 견적 금액을 낮출 수 있습니다.
Would fewer launch sites still give you a useful trial?|도입 사업장을 줄여도 의미 있는 시험이 될까요?
Let's compare the cost over the full contract term.|계약 기간 전체에 걸친 비용을 비교해 보죠.
Do both offers include the same level of support?|두 제안 모두 같은 수준의 지원을 포함하나요?
Your team would still own the internal training effort.|내부 교육에 드는 업무는 여전히 고객사에서 맡으셔야 합니다.
I can request a discount if the order volume is firm.|주문량이 확정되면 할인을 요청해 볼 수 있습니다.
A longer commitment would give us more room on price.|이용 약정 기간을 늘리면 가격을 더 조정할 여지가 있습니다.
Is there flexibility in when the budget can be used?|예산을 집행하는 시점은 조정이 가능한가요?
What would close the gap without dropping essential coverage?|필수 지원을 유지하면서 예산 차이를 어떻게 좁힐 수 있을까요?
I don't have approval to match that price today.|현재 그 가격에 맞춰 드릴 권한은 없습니다.
I can come back with two ways to reduce the cost.|비용을 낮출 수 있는 두 가지 방안을 마련해 다시 말씀드리겠습니다.
Would a capped trial make the spend easier to approve?|지출 상한을 둔 시범 운영이라면 승인이 더 쉬워질까요?
Let's keep the service level clear in any revised offer.|견적을 고쳐도 제공하는 서비스 수준은 명확히 적어 두죠.
If price were settled, what other concerns would remain?|가격이 합의된다면 또 어떤 우려가 남을까요?
`,
  ),
  group(
    '영업·협상',
    '상대도 수용할 양보안 만들기',
    '가격·물량·납기를 교환 조건으로 놓고 쌍방이 수용할 조합을 찾습니다.',
    `
Which terms matter most to your team?|귀사에서 가장 중요하게 보는 조건은 무엇인가요?
We're flexible on timing within the quarter.|이번 분기 안이라면 일정은 유연하게 조정할 수 있습니다.
If we hold the price, could you confirm the volume?|가격을 유지하면 물량을 확정해 주실 수 있나요?
Could we trade a shorter lead time for a fixed order schedule?|발주 일정을 고정하는 조건으로 납기를 단축할 수 있을까요?
What could you offer in return for exclusivity?|독점권을 드린다면 대신 무엇을 제안하실 수 있나요?
I'd like to look at the package as a whole.|조건 전체를 묶어서 보고 싶습니다.
That concession depends on the payment terms we've discussed.|그 양보는 앞서 논의한 지급 조건을 전제로 합니다.
Would an introductory rate work for the first phase?|첫 단계에 한해 도입 특별 요금을 적용하면 어떨까요?
Let's avoid reopening points we've already settled.|이미 합의한 사항은 다시 논의하지 않도록 하죠.
What would a workable middle ground look like to you?|어느 정도면 현실적인 절충안이 될까요?
Our limit is the amount of support we can staff reliably.|안정적으로 인력을 배치해 지원할 수 있는 범위에 한계가 있습니다.
Could the service window move instead of the delivery date?|납품일 대신 서비스 제공 시간대를 옮길 수 있을까요?
I'd need something more specific before I could recommend that.|내부에 추천하려면 좀 더 구체적인 조건이 필요합니다.
We can make that change if it applies to new orders only.|신규 주문에만 적용한다면 그렇게 변경할 수 있습니다.
Do those terms still work if demand falls short?|수요가 예상보다 적어도 그 조건이 유효할까요?
Let's put a review date on the temporary arrangement.|임시 합의를 언제 다시 검토할지 날짜를 정해 두죠.
I'd like to check this trade-off with our delivery team.|이 교환 조건을 납품 담당 팀과 확인하고 싶습니다.
Are we close enough to draft a revised offer?|수정 제안을 작성할 만큼 의견이 가까워졌을까요?
Can we treat these points as one proposal?|이 조건들을 하나의 제안으로 묶어 볼 수 있을까요?
I'll capture the conditions attached to each concession.|각 양보 사항에 붙는 조건을 기록해 두겠습니다.
`,
  ),
  group(
    '영업·협상',
    '시범 도입의 성공 조건 합의하기',
    '짧은 유료·무료 시범 운영을 시작하기 전에 평가 방법을 정합니다.',
    `
What are we trying to learn from the pilot?|이번 시범 운영으로 무엇을 알아보려 하나요?
Which team would give us a representative test?|어느 팀에서 시험해야 실제 사용 환경을 잘 반영할까요?
Let's agree on a baseline before we change anything.|무엇이든 바꾸기 전에 비교할 기준부터 합의하죠.
How will you measure a reduction in manual work?|수작업이 줄었다는 점은 어떻게 측정하실 건가요?
We should include a user who hasn't seen the demo.|시연을 보지 않은 사용자도 참여시키는 것이 좋겠습니다.
Would a single site give us enough variety?|한 사업장만으로 충분히 다양한 사례를 볼 수 있을까요?
Who can approve the use of sample customer records?|고객 기록 샘플 사용은 누가 승인할 수 있나요?
We can start with anonymized records if needed.|필요하면 개인을 식별할 수 없게 처리한 기록으로 시작할 수 있습니다.
What would make the trial inconclusive?|어떤 상황이면 시험 결과로 결론을 내리기 어려울까요?
The trial should include at least one busy period.|시범 운영 기간에 적어도 한 번은 바쁜 시기가 들어가야 합니다.
How often should we check in with the pilot users?|시범 사용자와 얼마나 자주 의견을 나눌까요?
Let's name one person to collect feedback on each side.|양쪽에서 한 명씩 의견을 모을 담당자를 지정하죠.
I'll record any issues that need a workaround.|별도의 대응 방법이 필요한 문제는 기록하겠습니다.
What would stop the trial early?|어떤 경우에 시험을 조기 종료할까요?
Please flag any changes to your staffing during the test.|시험 중 인력 배치가 달라지면 알려 주세요.
Shall we reserve time now for the final readout?|결과를 공유할 시간을 지금 잡아 둘까요?
The trial won't roll into a paid term automatically.|시범 이용이 끝나도 자동으로 유료 기간으로 넘어가지는 않습니다.
Who will present the findings to your sponsor?|누가 추진 책임자에게 결과를 발표하실 건가요?
How quickly could you expand if the pilot succeeds?|시험이 성공하면 얼마나 빨리 확대하실 수 있나요?
We'll document the exit plan before the pilot starts.|시범 운영을 시작하기 전에 종료 절차를 문서로 정리하겠습니다.
`,
  ),
  group(
    '영업·협상',
    '구매 결정과 내부 승인 따라가기',
    '구매자의 내부 심사 과정과 다음 결정에 필요한 자료를 파악합니다.',
    `
Who signs off once your team recommends a supplier?|팀에서 공급사를 추천하면 누가 최종 승인하시나요?
Does procurement need to review us before the pilot?|시범 운영 전에도 구매 부서의 심사가 필요한가요?
What does your security review normally cover?|보통 보안 심사에서는 어떤 내용을 확인하나요?
Is there a standard questionnaire we should complete?|저희가 작성해야 하는 표준 질문지가 있나요?
Which documents belong in the approval packet?|승인 요청 자료에 어떤 문서를 넣어야 하나요?
Would your finance team like a cost summary?|재무팀에 비용 요약본이 필요할까요?
I can provide references from customers in your sector.|같은 업종에서 이용 중인 고객사의 추천 의견을 전달해 드릴 수 있습니다.
May we contact your reviewer directly about technical questions?|기술 관련 질문은 검토 담당자에게 직접 문의해도 될까요?
What's the usual turnaround for legal review?|법무 검토에는 보통 얼마나 걸리나요?
Are there any internal deadlines we should plan around?|저희가 일정에 반영해야 할 내부 마감이 있을까요?
Who can act as a backup if the approver is away?|승인자가 부재중이면 누가 대신할 수 있나요?
Will the final decision be made at a committee meeting?|최종 결정은 위원회 회의에서 내려지나요?
Would a one-page comparison help the committee?|한 장짜리 비교표가 위원회 검토에 도움이 될까요?
What question is the sponsor most likely to ask?|추진 책임자가 어떤 질문을 할 가능성이 가장 높나요?
We can join for just the technical section.|기술 내용을 다루는 순서에만 저희가 참석할 수 있습니다.
How would you prefer us to handle follow-up questions?|추가 질문에는 저희가 어떤 방식으로 대응하면 좋을까요?
Has the approval route changed since your last purchase?|지난 구매 이후 승인 절차가 바뀐 점이 있나요?
I'll leave time for your team to discuss this privately.|내부적으로 논의하실 시간을 드리겠습니다.
Would it help if I sent a decision timeline?|결정까지의 일정을 정리해 보내드리면 도움이 될까요?
What needs to be true before you can issue the order?|어떤 조건이 갖춰져야 발주가 가능한가요?
`,
  ),
  group(
    '영업·협상',
    '잠재 고객과 후속 대화 열기',
    '상담 후 재촉하는 인상을 줄이면서 다음 논의의 필요성을 확인합니다.',
    `
You mentioned your planning cycle would end this week.|이번 주에 계획 수립이 마무리된다고 말씀하셨죠.
Is improving the intake process still a priority?|접수 절차 개선이 지금도 우선순위에 있나요?
I found an answer to the question you raised about reporting.|보고서와 관련해 주셨던 질문의 답을 확인했습니다.
Would you like me to send the short version first?|짧은 요약부터 보내드릴까요?
Is someone else taking the lead on the evaluation now?|지금은 다른 분이 검토를 주도하고 계시나요?
I can reconnect after your budget discussion.|예산 논의를 마치신 뒤 다시 연락드려도 됩니다.
Would a written update suit you better than another call?|다시 통화하기보다 서면으로 소식을 받는 편이 나으신가요?
Has anything changed since we mapped out the next steps?|다음 단계를 정한 뒤 달라진 점이 있나요?
I wanted to close the loop on the sample you requested.|요청하신 샘플 건을 마무리하고자 연락드렸습니다.
Did the comparison sheet reach the right people?|비교표가 검토하실 분들께 잘 전달됐나요?
What feedback have you heard from the site managers?|현장 관리자들에게서 어떤 의견을 들으셨나요?
Would a conversation with an existing customer help?|기존 고객과 직접 이야기해 보시면 도움이 될까요?
We can pause here if the timing isn't right.|시기가 적절하지 않다면 여기서 잠시 멈춰도 됩니다.
When would it be useful for me to check back?|언제쯤 제가 다시 연락드리면 도움이 될까요?
Is there a concern we haven't covered yet?|저희가 아직 다루지 않은 우려 사항이 있나요?
I can keep the next discussion focused on implementation.|다음 논의는 구축 내용에 집중해 진행할 수 있습니다.
Would an introduction to our implementation lead help you move this forward?|도입 담당자를 소개해 드리면 다음 단계를 진행하는 데 도움이 될까요?
I'll update our records so we don't duplicate outreach.|중복 연락이 가지 않게 저희 기록을 갱신하겠습니다.
Please tell me if you'd prefer us to close the inquiry.|이번 문의를 종료하는 편이 좋다면 말씀해 주세요.
I appreciate knowing where things stand on your side.|귀사의 현재 상황을 알려 주셔서 감사합니다.
`,
  ),
  group(
    '영업·협상',
    '갱신과 이용 확대 논의하기',
    '계약 만료에 앞서 현재 사용 경험을 바탕으로 갱신 범위를 설계합니다.',
    `
Your current term ends at the close of the quarter.|현재 계약은 이번 분기 말에 종료됩니다.
What has changed for your team since you first signed?|처음 계약한 이후 팀에 어떤 변화가 있었나요?
Which parts of the service are you relying on most?|현재 가장 많이 의존하는 서비스는 어떤 것인가요?
Are there licenses you're paying for but no longer using?|비용을 내고 있지만 더 이상 쓰지 않는 라이선스가 있나요?
Let's right-size the renewal to your actual usage.|실제 이용량에 맞춰 갱신 규모를 조정하죠.
Would the new branch need the same setup?|새 지점에도 동일한 구성이 필요할까요?
We can add the branch under the existing agreement.|기존 계약에 해당 지점을 추가할 수 있습니다.
Would one renewal date simplify your administration?|갱신일을 하나로 맞추면 관리하기가 더 쉬워질까요?
What results should we summarize for your renewal review?|갱신 검토용으로 어떤 성과를 정리해 드릴까요?
Your support usage has shifted toward the evening hours.|지원 서비스를 이용하시는 시간이 저녁 시간대로 옮겨갔습니다.
Shall we review whether the coverage still fits?|기존 지원 범위가 여전히 적합한지 살펴볼까요?
The proposed renewal keeps your existing service commitments.|갱신 제안에는 기존에 약속한 서비스 조건이 유지됩니다.
I'll highlight anything that differs from the current agreement.|현재 계약과 달라지는 사항은 따로 표시하겠습니다.
Would you prefer a short extension while you evaluate options?|대안을 검토하시는 동안 단기로 연장하는 편이 좋으실까요?
How far ahead do you need the renewal paperwork?|갱신 서류는 얼마 전에 받아야 하시나요?
Could we bring the new department into the review?|새 부서도 이번 검토에 참여시키면 어떨까요?
A wider rollout may need a different onboarding schedule.|더 넓게 도입하려면 교육 일정을 달리 잡아야 할 수 있습니다.
Which expansions are confirmed and which are still tentative?|확정된 확대 계획과 아직 잠정적인 계획은 각각 무엇인가요?
I'll prepare a renewal-only option alongside the expansion proposal.|확대 제안과 함께 기존 범위만 갱신하는 안도 준비하겠습니다.
Who should receive the formal renewal notice?|공식 갱신 통지는 누구에게 보내야 할까요?
`,
  ),
  group(
    '영업·협상',
    '합의 내용과 다음 절차 확정하기',
    '막바지 협상에서 미결 사항을 확인하고 서명 이후의 일을 정합니다.',
    `
Are there any open terms that would prevent signature?|서명을 가로막는 미합의 조건이 아직 있나요?
We've agreed on scope, price, and the start date.|범위와 가격, 시작일에는 합의했습니다.
Let's mark the remaining clause for legal review.|남은 조항은 법무 검토 대상으로 표시하죠.
Who has authority to sign on your behalf?|귀사를 대표해 서명할 권한은 누구에게 있나요?
Should the agreement name the parent company or the subsidiary?|계약 당사자를 모회사와 자회사 중 어디로 적어야 할까요?
I'll send a clean copy with the agreed edits.|합의한 수정 사항을 반영한 최종 정리본을 보내드리겠습니다.
Please compare the attachment with the version we discussed.|첨부 파일을 논의한 버전과 대조해 주세요.
We don't want an older draft entering the signature process.|예전 초안이 서명 절차에 들어가지 않게 하려 합니다.
Is an electronic signature acceptable to your team?|귀사에서는 전자 서명으로 진행해도 괜찮을까요?
Who should receive the countersigned copy?|양측 서명이 완료된 사본은 누구에게 보내면 될까요?
The kickoff can be booked once both signatures are in.|양측 서명이 끝나면 착수 회의 일정을 잡을 수 있습니다.
Shall we pencil in a date while the paperwork circulates?|서류가 오가는 동안 일단 날짜를 잠정적으로 잡아 둘까요?
Which details do you need for the purchase order?|발주서 발행에 어떤 정보가 필요하신가요?
I'll introduce our implementation lead once the order is confirmed.|주문이 확정되면 저희 구축 책임자를 소개해 드리겠습니다.
The sales notes will go to your implementation team.|영업 단계에서 정리한 내용은 고객사 구축 팀에 전달하겠습니다.
What should the delivery team know about your first milestone?|첫 목표 일정과 관련해 납품 팀이 알아야 할 점은 무엇인가요?
Let's confirm who owns communication after the handoff.|인계 후 연락을 누가 맡을지 확인하죠.
Do we have permission to announce the partnership externally?|이번 협력 관계를 외부에 발표해도 될까요?
We'll wait for your approval on the wording.|문구에 관해 귀사 승인을 기다리겠습니다.
I look forward to working with you through the launch.|정식 도입까지 함께 일할 수 있기를 기대합니다.
`,
  ),
  group(
    '구매·파트너',
    '공급사에 견적 요청하기',
    '구매 부서가 서로 비교할 수 있는 견적을 받도록 요구 사항을 설명합니다.',
    `
Could you give us a ballpark figure before we finalize the specifications?|사양을 확정하기 전에 대략적인 금액을 알려 주실 수 있나요?
We'd like a formal quote for the items in the attachment.|첨부 목록의 품목에 대해 정식 견적을 받고 싶습니다.
Please show the unit price at each volume level.|수량 구간별 단가를 표시해 주세요.
Can you quote the optional parts separately?|선택 부품은 따로 견적을 내주시겠어요?
What minimum order quantity applies to the custom finish?|맞춤 마감에는 최소 주문량이 어떻게 적용되나요?
Please state how long your offer remains valid.|제안 가격이 언제까지 유효한지 명시해 주세요.
A budget estimate is enough for this round.|이번 단계에서는 예산 검토용 대략적인 견적이면 충분합니다.
Please include freight charges to our receiving site.|저희 수령처까지의 운임도 포함해 주세요.
Which specifications are driving the unit cost?|어떤 사양이 단가에 주로 영향을 주나요?
Can you quote an equivalent if the original item is unavailable?|원래 품목을 구할 수 없다면 동등한 대체품으로 견적을 주실 수 있나요?
We need to compare offers on the same basis.|같은 기준으로 견적을 비교해야 합니다.
Does your quote include tooling costs?|견적에 금형이나 공구 제작 비용이 포함돼 있나요?
Please itemize any fees we would pay only once.|일회성 비용은 항목별로 구분해 주세요.
What lead time should we assume for our first order?|첫 주문 납기는 어느 정도로 잡으면 될까요?
Can you supply a sample before we commit to a production run?|양산을 확정하기 전에 샘플을 보내 주실 수 있나요?
We're collecting quotes for planning purposes at this stage.|현재는 계획 수립을 위해 견적을 모으는 단계입니다.
Please flag any departure from the specifications.|요청 사양과 다른 부분은 따로 표시해 주세요.
Should technical questions go through your sales desk?|기술 문의도 영업 창구를 통해 전달해야 하나요?
Could you return your pricing in the attached template?|첨부 양식에 가격을 기입해 보내 주시겠어요?
We'll acknowledge receipt when your proposal arrives.|제안서를 받으면 수신 확인을 드리겠습니다.
`,
  ),
  group(
    '구매·파트너',
    '공급 능력과 거래 적합성 확인하기',
    '새 공급사를 선정하기 전에 납기·생산 여력·지원 체계를 검토합니다.',
    `
How much spare capacity do you have in a typical month?|보통 한 달에 생산 여력이 얼마나 남나요?
Which steps do you handle in house?|어떤 공정을 자체적으로 처리하시나요?
Do you subcontract any part of the assembly?|조립 과정 중 외주로 맡기는 부분이 있나요?
Where would our orders be manufactured?|저희 주문분은 어느 곳에서 생산되나요?
Could we arrange a visit to the production site?|생산 현장을 방문할 수 있을까요?
What is your backup plan if the main line stops?|주 생산 라인이 중단되면 어떤 대체 계획이 있나요?
How do you decide which orders to prioritize during a shortage?|물량이 부족할 때 어느 주문을 우선할지 어떻게 결정하시나요?
Can you trace a finished item to its production batch?|완제품에서 생산 배치까지 추적할 수 있나요?
How quickly would we hear about a significant production change?|큰 생산 변경이 생기면 얼마나 빨리 통보받을 수 있나요?
Who manages quality issues after dispatch?|출고 후 품질 문제는 누가 담당하시나요?
What proportion of your shipments arrives within the agreed window?|합의한 기간 안에 도착하는 배송 비율이 어느 정도인가요?
May we speak to a buyer with similar volumes?|저희와 구매량이 비슷한 고객 담당자와 이야기할 수 있을까요?
How do you train temporary staff during peak season?|성수기 임시 인력은 어떻게 교육하시나요?
Could you share a current copy of your certification?|현재 유효한 인증서 사본을 보내 주시겠어요?
Who can authorize a change to an approved component?|승인된 부품의 변경은 누가 허가할 수 있나요?
How much notice do you need for a demand spike?|수요가 급증하면 얼마나 미리 알려드려야 하나요?
Do you keep a local stock of critical spares?|주요 예비 부품을 현지에 비축하고 계시나요?
Which orders would be affected if that facility closed?|해당 시설이 문을 닫으면 어느 주문이 영향을 받나요?
I'd like to understand your escalation process after hours.|업무 시간 외에 문제가 생기면 어떻게 상급 담당자에게 전달되는지 알고 싶습니다.
We'll weigh reliability alongside the quoted price.|견적 가격과 함께 공급의 안정성도 평가하겠습니다.
`,
  ),
  group(
    '구매·파트너',
    '발주서 발행과 수정 조율하기',
    '발주 번호·사양·납품처를 확인하고 기존 주문에 변경을 반영합니다.',
    `
We've issued a purchase order against your latest quotation.|가장 최근 견적을 기준으로 발주서를 발행했습니다.
Please quote our order number on all correspondence.|관련 서신에는 항상 저희 발주 번호를 기재해 주세요.
Can you confirm receipt before starting production?|생산을 시작하기 전에 발주서 수신을 확인해 주시겠어요?
The delivery address differs from our billing address.|납품 주소는 청구서 수신 주소와 다릅니다.
Please check the revision number on the drawing.|도면의 개정 번호를 확인해 주세요.
That line item should be ordered in packs, not individual units.|해당 항목은 낱개가 아닌 묶음 단위로 주문해야 합니다.
I've corrected the quantity on the second line.|두 번째 항목의 수량을 수정했습니다.
Please use the amended order attached to this message.|이 메시지에 첨부한 수정 발주서를 사용해 주세요.
Can the extra items go on the existing order?|추가 품목을 기존 발주에 포함할 수 있나요?
A new order number is required for the separate site.|다른 사업장 건은 새 발주 번호가 필요합니다.
We need written acknowledgement of the revised delivery date.|변경된 납품일을 수락한다는 서면 확인이 필요합니다.
At what point does the order become noncancelable?|어느 단계부터 발주를 취소할 수 없나요?
Hold the release until we confirm the final artwork.|최종 디자인을 확인할 때까지 발주 진행을 보류해 주세요.
Is there still time to amend the packaging specification?|포장 사양을 수정할 시간이 아직 있을까요?
Please keep the original unit price on the corrected order.|수정 발주서에도 원래 단가를 유지해 주세요.
The blanket order covers releases over the full year.|이 포괄 발주는 연중 나누어 요청할 물량을 포함합니다.
We'll send a release notice for each delivery.|납품 회차마다 별도로 출고 요청을 보내겠습니다.
Would you check the material code against your catalog?|자재 코드가 귀사 카탈로그와 일치하는지 확인해 주실래요?
Which changes would trigger a new setup charge?|어떤 변경을 하면 설정 비용이 다시 발생하나요?
Please send one confirmation covering all open items.|아직 처리 중인 모든 항목을 한 번에 모아 확인해 주세요.
`,
  ),
  group(
    '구매·파트너',
    '납기 차질을 앞두고 물량 확보하기',
    '공급이 부족하거나 출하가 늦어질 때 영향을 줄일 방안을 협의합니다.',
    `
How many units can you commit to shipping this week?|이번 주에 확실히 출하할 수 있는 수량은 얼마인가요?
Which part of the order is waiting on raw material?|주문 중 어느 부분이 원자재를 기다리고 있나요?
Can we reserve the available stock while you check the balance?|남은 수량을 확인하는 동안 현재 재고를 확보해 둘 수 있나요?
Our assembly line needs the fasteners ahead of the housings.|저희 조립 라인에는 외장 부품보다 체결 부품이 먼저 필요합니다.
What is the earliest realistic ship date?|현실적으로 가장 빠른 출하일은 언제인가요?
Could another plant take on the balance of the order?|다른 공장에서 나머지 발주 물량을 맡을 수 있을까요?
Airfreight is an option for the urgent pieces only.|급한 부품에 한해서는 항공 운송을 고려할 수 있습니다.
How much time would expedited shipping actually save?|긴급 운송으로 실제 얼마나 시간을 줄일 수 있나요?
Please tell us which date is confirmed and which is an estimate.|어느 날짜가 확정이고 어느 날짜가 추정인지 알려 주세요.
We can accept an early delivery if storage is the constraint.|보관 공간이 문제라면 예정보다 일찍 납품받을 수 있습니다.
The site has no space for unscheduled deliveries.|현장에는 예정에 없는 납품 물량을 둘 공간이 없습니다.
What substitute material would meet the same requirement?|같은 요구 조건을 충족하는 대체 자재가 무엇인가요?
Our engineers need to approve any material substitution.|자재를 대체하려면 저희 엔지니어의 승인이 필요합니다.
Could we share the extra freight cost on this shipment?|이번 배송의 추가 운임을 분담할 수 있을까요?
We're looking for a recovery schedule we can plan against.|저희가 계획의 기준으로 삼을 수 있는 만회 일정을 원합니다.
Please update us before the next dispatch cutoff.|다음 출하 마감 전에 상황을 알려 주세요.
What stock should we hold until supply stabilizes?|공급이 안정될 때까지 어느 정도 재고를 보유해야 할까요?
Can you protect our allocation through the end of the month?|월말까지 저희 배정 물량을 유지해 주실 수 있나요?
I'll alert our receiving team to the split arrival.|물량이 나뉘어 도착한다고 저희 입고 팀에 전달하겠습니다.
Which constraint is most likely to move the date again?|어떤 제약 때문에 일정이 다시 바뀔 가능성이 가장 큰가요?
`,
  ),
  group(
    '구매·파트너',
    '검수 불합격과 시정 조치 요청하기',
    '입고 검수에서 차이가 발견되어 증거를 교환하고 재발 방지를 논의합니다.',
    `
The latest batch didn't pass our incoming inspection.|최근 들어온 물량이 저희 입고 검사를 통과하지 못했습니다.
We found a variation outside the agreed tolerance.|합의된 허용 오차를 벗어나는 편차를 발견했습니다.
Could you confirm the batch number on your end?|귀사 쪽에서도 배치 번호를 확인해 주시겠어요?
We've set the affected units aside for inspection.|영향받은 제품은 검사를 위해 따로 보관했습니다.
The photos show where the surface finish differs.|사진에서 표면 마감이 다른 위치를 볼 수 있습니다.
Would you like us to retain a physical sample?|실물 샘플을 보관해 둘까요?
Let's compare our measurement methods first.|먼저 양측의 측정 방식을 비교해 보죠.
Is this isolated to one shift or a wider run?|한 근무조의 생산분에 한정된 문제인가요, 아니면 더 넓은 물량에 해당하나요?
How are you containing the issue at the factory?|공장에서 문제가 확산되지 않도록 어떤 조치를 하고 계시나요?
Please hold any stock from the same lot.|동일 로트에서 나온 재고는 출하를 보류해 주세요.
We need a short-term fix while you investigate the cause.|원인을 조사하시는 동안 적용할 단기 대책이 필요합니다.
Could your team sort the remaining stock on site?|귀사 팀에서 현장에 남은 재고를 선별할 수 있을까요?
What evidence will show that the correction is effective?|시정 조치가 효과를 냈는지 어떤 근거로 확인할 수 있나요?
The first replacement batch will need a fresh inspection.|첫 교체 물량은 새로 검수를 받아야 합니다.
Who will sign off on the reworked units?|재작업한 제품은 누가 최종 승인하시나요?
Please distinguish immediate corrections from long-term prevention.|즉시 시정할 사항과 장기 재발 방지 대책을 구분해 주세요.
Will the process change affect the product specification?|공정 변경이 제품 사양에도 영향을 주나요?
We can release the unaffected stock once it's identified.|영향이 없다고 확인된 재고는 출고할 수 있습니다.
Let's agree on a deadline for the corrective action report.|시정 조치 보고서의 제출 기한을 합의하죠.
We'll close the claim after the follow-up inspection.|후속 검사가 끝난 뒤 이 클레임을 종결하겠습니다.
`,
  ),
  group(
    '구매·파트너',
    '공급 계약 조건 다듬기',
    '계약을 검토하며 단가 조정과 위험 분담의 조건을 문서화합니다.',
    `
Is there any room for negotiation on the minimum annual spend?|최소 연간 구매액을 협상할 여지가 있을까요?
We could meet you halfway on the setup fee.|초기 설정비는 양쪽 제안의 중간 선에서 맞춰 볼 수 있습니다.
How would a price adjustment be calculated?|가격 조정액은 어떤 방식으로 산정하나요?
Could we tie changes to a published price index?|공개된 가격 지수에 연동해 가격을 조정할 수 있을까요?
We'd need advance notice of any rate increase.|요율 인상이 있다면 사전 통지가 필요합니다.
Can the initial term start on the first delivery date?|첫 납품일을 최초 계약 기간의 시작일로 정할 수 있나요?
How much notice is required to end the agreement?|계약을 종료하려면 얼마 전에 통보해야 하나요?
Does the renewal clause apply to all product lines?|갱신 조항은 모든 제품군에 적용되나요?
Our standard payment term runs from receipt of a valid invoice.|저희 표준 지급 기간은 유효한 청구서를 받은 날부터 계산합니다.
Would you consider a discount for earlier payment?|조기에 대금을 지급하면 할인을 검토해 주시겠어요?
Who pays for storage if delivery has to be postponed?|납품을 미뤄야 하면 보관료는 누가 부담하나요?
We should spell out who owns the custom tooling.|맞춤 금형과 공구의 소유권이 누구에게 있는지 명시해야 합니다.
Does the warranty cover replacement labor as well as parts?|보증 범위가 부품뿐 아니라 교체 작업비까지 포함하나요?
Can a limited exception be recorded in an addendum?|일부 예외를 부속 합의서에 기록할 수 있을까요?
Please mark the clause your legal team wants to revisit.|귀사 법무팀이 다시 검토하려는 조항을 표시해 주세요.
We can accept that wording subject to final review.|최종 검토를 전제로 그 문구를 수용할 수 있습니다.
How will outstanding orders be handled if the contract ends?|계약이 종료되면 미처리 발주는 어떻게 처리하나요?
Let's confirm which document takes precedence if terms conflict.|조건이 충돌할 경우 어떤 문서가 우선하는지 확인하죠.
I'll send our comments as tracked changes.|변경 내용 추적을 켜서 저희 의견을 보내겠습니다.
Are both parties working from the same draft now?|이제 양측이 같은 초안을 기준으로 검토하고 있나요?
`,
  ),
  group(
    '구매·파트너',
    '청구 차이와 대금 지급 조율하기',
    '입고 기록·발주서·거래처 청구서가 일치하지 않을 때 차이를 확인합니다.',
    `
The quantity billed doesn't match our receiving record.|청구 수량이 저희 입고 기록과 일치하지 않습니다.
Could you send the signed delivery note?|서명된 납품 확인서를 보내 주시겠어요?
Our records show a partial shipment against this order.|저희 기록상 이 발주 건은 일부만 납품됐습니다.
Was the remaining balance shipped under a different reference?|남은 물량이 다른 번호로 출고됐나요?
The freight surcharge wasn't listed on the original quote.|기존 견적에는 운임 할증료가 기재되지 않았습니다.
Please explain the basis for the additional charge.|추가 청구의 산정 근거를 설명해 주세요.
We'll release the undisputed portion for payment.|이견이 없는 금액부터 지급 처리하겠습니다.
Could you issue a credit note for the returned items?|반품 품목에 대한 금액 차감 전표를 발행해 주시겠어요?
The corrected invoice should reference the original number.|수정 청구서에는 기존 청구서 번호를 기재해 주세요.
Who in your accounts team handles payment queries?|귀사 회계팀에서 지급 관련 문의는 누가 맡으시나요?
Please send the statement covering the full quarter.|분기 전체 거래 내역서를 보내 주세요.
There's a duplicate invoice in the statement.|거래 내역서에 같은 청구서가 두 번 들어 있습니다.
Could you confirm which entry should remain open?|어느 항목을 미결 상태로 남겨야 하는지 확인해 주시겠어요?
The payment run closed before the invoice cleared approval.|청구서 승인이 나기 전에 정기 지급 처리가 마감됐습니다.
Is an interim payment acceptable while we resolve the difference?|차이를 조정하는 동안 일부 금액을 먼저 지급해도 될까요?
I'll send the remittance advice once finance releases the funds.|재무팀에서 지급을 처리하면 송금 명세를 보내드리겠습니다.
The transfer reference should help you match the payment.|송금 참조 번호로 입금 내역을 대조하실 수 있습니다.
Which invoice did you apply our last payment to?|저희가 마지막으로 보낸 금액을 어느 청구서에 반영하셨나요?
We'll verify any bank detail changes through our usual contact.|계좌 정보 변경은 기존 담당자를 통해 확인하겠습니다.
Can you confirm the account is in good standing now?|이제 거래 계정에 미해결 지급 문제가 없는지 확인해 주시겠어요?
`,
  ),
  group(
    '구매·파트너',
    '파트너 공동 사업 시작하기',
    '두 회사가 같은 프로젝트를 시작하며 역할과 소통 방식을 정합니다.',
    `
Who will be our day-to-day counterpart on your team?|귀사에서 저희와 일상적으로 소통할 실무 담당자는 누구인가요?
Could you bring me up to speed on the discussions so far?|지금까지 논의가 어디까지 진행됐는지 알려 주시겠어요?
What does each side hope to get out of the partnership?|양측은 이번 협력을 통해 무엇을 얻기를 기대하나요?
Let's draw a clear line between our responsibilities.|양측의 책임 범위를 분명히 나누죠.
We'll lead customer training if you handle installation.|귀사에서 설치를 맡으면 고객 교육은 저희가 담당하겠습니다.
Where do our teams need to make decisions jointly?|양측 팀이 함께 결정해야 하는 부분은 어디인가요?
Can we name one lead from each organization?|각 회사에서 책임자 한 명씩 지정할까요?
Who can speak for the partnership at industry events?|업계 행사에서 누가 이 협력 관계를 대표해 발언할 수 있나요?
What information can we share before the launch?|정식 발표 전에 어떤 정보를 공유할 수 있나요?
Please use the approved logo files in joint materials.|공동 자료에는 승인된 로고 파일을 사용해 주세요.
Would a shared calendar help us coordinate field visits?|공유 일정표를 쓰면 현장 방문을 조율하기 쉬울까요?
Let's document how new leads get assigned.|새 잠재 고객을 어떻게 배정할지 문서로 남기죠.
Which team handles requests from customers we both serve?|양측의 공통 고객에게서 온 요청은 어느 팀이 맡나요?
We'll agree on the wording before either team contacts the client.|어느 쪽이든 고객에게 연락하기 전에 전달 내용을 맞추겠습니다.
How should we resolve disagreements between the working teams?|실무 팀 사이에 이견이 생기면 어떻게 조정할까요?
Can we reserve executive involvement for major decisions?|큰 결정을 내릴 때만 경영진이 참여하도록 할 수 있을까요?
Our first joint milestone is a working pilot at one site.|첫 공동 목표는 한 사업장에서 시범 운영을 실제로 시작하는 것입니다.
Let's check that both teams have the same launch date.|양측 팀이 같은 출시일을 기준으로 하고 있는지 확인하죠.
I'll circulate a contact list after the kickoff.|착수 회의가 끝나면 담당자 연락처 목록을 공유하겠습니다.
What would help your team get off to a good start?|어떤 지원이 있으면 귀사 팀이 순조롭게 시작할 수 있을까요?
`,
  ),
  group(
    '구매·파트너',
    '분기별 파트너 성과 점검하기',
    '공급사나 협력사와 결과를 검토하고 다음 기간의 개선점을 정합니다.',
    `
Let's start with the commitments from our last review.|지난 검토에서 약속한 사항부터 살펴보죠.
Which targets did we meet consistently this quarter?|이번 분기에 꾸준히 달성한 목표는 무엇인가요?
Delivery performance improved after the schedule change.|일정을 조정한 뒤 납품 성과가 개선됐습니다.
The average hides a few significant delays.|평균만 보면 몇 차례 있었던 큰 지연이 드러나지 않습니다.
Can we look at performance by product line?|제품군별로 성과를 살펴볼 수 있을까요?
What changed at the sites with the strongest results?|성과가 가장 좋았던 사업장에서는 무엇이 달라졌나요?
Do both teams calculate the defect rate the same way?|양측 팀이 불량률을 같은 방식으로 계산하나요?
We need a common definition of an on-time delivery.|정시 납품으로 인정할 기준을 함께 정해야 합니다.
Which improvement had the biggest effect on the customer?|어떤 개선이 고객에게 가장 큰 영향을 미쳤나요?
Let's compare the forecast with the orders we actually placed.|수요 예측과 저희의 실제 발주량을 비교해 보죠.
Were any costs shifted from one team to the other?|한쪽 팀의 비용이 다른 팀으로 옮겨간 부분이 있었나요?
What support from us would make the next target achievable?|다음 목표를 달성하려면 저희가 어떤 지원을 해야 할까요?
Can we focus on two practical improvements for next quarter?|다음 분기에는 실행 가능한 개선 사항 두 가지에 집중할까요?
Who will own the follow-up on packaging waste?|포장 폐기물에 대한 후속 조치는 누가 맡을까요?
Let's put a named owner beside each action.|실행 항목마다 담당자의 이름을 적어 두죠.
How will we know if the new arrangement is working?|새로운 방식이 효과적인지는 어떻게 확인할까요?
I'd like to recognize the team that resolved the backlog.|밀린 물량을 해소한 팀의 수고를 인정하고 싶습니다.
Which issue should go on the agenda for our leadership teams?|어떤 문제를 양사 경영진의 논의 안건에 올릴까요?
Please correct anything we've misunderstood in the scorecard.|평가표에 저희가 잘못 이해한 부분이 있다면 수정해 주세요.
We'll revisit the open actions at our next partner review.|미완료 조치는 다음 파트너 검토 때 다시 점검하겠습니다.
`,
  ),
  group(
    '구매·파트너',
    '공급사 변경과 인계 마무리하기',
    '기존 거래를 정리하며 미결 주문, 자료 인계, 고객 지원의 연속성을 확인합니다.',
    `
We've decided to move this product line to another supplier.|이 제품군은 다른 공급사로 옮기기로 했습니다.
I'd like to agree on a transition that works for both sides.|양측이 실행할 수 있는 전환 계획을 합의하고 싶습니다.
Which orders will you complete before the final delivery?|마지막 납품 전까지 어느 발주 건을 완료하실 수 있나요?
Please list any materials already purchased on our behalf.|저희 발주를 위해 이미 구매한 자재를 목록으로 정리해 주세요.
Can unused stock be transferred to the new supplier?|미사용 재고를 새 공급사로 이전할 수 있나요?
Who owns the drawings created during the contract?|계약 기간에 작성한 도면은 누구 소유인가요?
We need an inventory of the tools held at your site.|귀사 현장에서 보관 중인 공구 목록이 필요합니다.
How should we arrange collection of our equipment?|저희 장비의 회수를 어떻게 진행하면 될까요?
The handover should include the latest approved specifications.|인계 자료에는 최종 승인된 사양이 포함돼야 합니다.
Would a joint walkthrough help the incoming team?|새로 맡는 팀과 함께 현장을 둘러보면 도움이 될까요?
We'd like to avoid a gap in warranty support.|보증 지원에 공백이 생기지 않도록 하고 싶습니다.
Who will handle claims for units shipped before the change?|전환 전에 출하된 제품의 클레임은 누가 처리하나요?
Please identify any data your team is required to retain.|귀사에서 의무적으로 보관해야 할 데이터가 있다면 알려 주세요.
Let's schedule access removal after the handover is verified.|인계 확인 후 이용 권한을 회수하도록 일정을 잡죠.
Have all outstanding credits been applied?|아직 남아 있던 차감액은 모두 반영됐나요?
Our final reconciliation should include deposits and returns.|최종 정산에는 보증금과 반품 건도 포함해야 합니다.
What notice should we give customers about the change?|이번 변경을 고객에게 어떤 내용으로 알려야 할까요?
I'll confirm receipt when the last files have transferred.|마지막 파일까지 이전되면 수신 확인을 드리겠습니다.
We'd welcome your feedback on how the transition went.|전환 과정이 어땠는지 의견을 들려주시면 감사하겠습니다.
Thank you for supporting us through the changeover.|전환이 마무리될 때까지 협조해 주셔서 감사합니다.
`,
  ),
  group(
    '인사·성장',
    '지원자에게 역할 소개하기',
    '채용 면접에서 공고의 직함을 넘어 실제 일과 기대를 설명합니다.',
    `
Let me give you a sense of what the role looks like in practice.|실제로 이 직무에서 어떤 일을 하게 되는지 말씀드리겠습니다.
The person in this role works closely with our field teams.|이 직무를 맡는 분은 현장 팀과 긴밀히 협업합니다.
What drew you to this particular opening?|특히 이 채용 공고에 관심을 갖게 된 이유가 무엇인가요?
Which part of the role would you like to explore first?|직무의 어느 부분부터 자세히 알아보고 싶으신가요?
A typical week includes both planned work and urgent requests.|보통 한 주에는 계획된 업무와 긴급 요청이 모두 있습니다.
The team is adding this position to support a new service.|새 서비스를 지원하기 위해 이 자리를 신설합니다.
You'll have an experienced colleague to turn to at first.|초반에는 도움을 구할 수 있는 경험 많은 동료가 있습니다.
How does that balance compare with your current role?|그 업무 비중이 지금 맡고 계신 직무와 비교해 어떤가요?
What kind of working environment brings out your best?|어떤 업무 환경에서 역량을 가장 잘 발휘하시나요?
There's scope to shape the process as the team grows.|팀이 성장하면서 업무 방식을 직접 만들어 갈 여지가 있습니다.
The first priority would be getting familiar with our customers.|가장 먼저 할 일은 저희 고객을 알아가는 것입니다.
What would you want to learn about your future manager?|함께 일할 관리자에 대해 어떤 점을 알고 싶으신가요?
We can discuss the travel expectations in more detail.|출장이 얼마나 필요한지 더 구체적으로 이야기할 수 있습니다.
The shifts rotate, and the schedule is published in advance.|교대 근무를 하며 일정은 미리 공지합니다.
Is there an aspect of the job description you'd like clarified?|직무 설명에서 더 명확히 알고 싶은 부분이 있나요?
I'll explain how decisions are made within the team.|팀 안에서 어떤 방식으로 의사결정이 이뤄지는지 설명드리겠습니다.
We judge success by the quality of the handover between shifts.|근무조 사이의 인계가 얼마나 잘되는지를 성과 기준으로 봅니다.
Would you like to hear from someone doing similar work?|비슷한 일을 하는 팀원의 이야기도 들어 보시겠어요?
The next conversation will focus on a short work sample.|다음 면접에서는 간단한 실무 과제를 중심으로 이야기합니다.
What information would help you decide whether to continue?|다음 전형에 참여할지 결정하는 데 어떤 정보가 도움이 될까요?
`,
  ),
  group(
    '인사·성장',
    '면접에서 경험과 기여 설명하기',
    '지원자가 구체적인 경험을 들어 자신이 한 일과 그 결과를 전달합니다.',
    `
A good example comes from my last product launch.|지난 제품 출시 경험을 예로 들 수 있습니다.
I was responsible for coordinating the handoff between two teams.|저는 두 팀 사이의 인계를 조율하는 역할을 맡았습니다.
The hardest part was getting agreement on the scope.|가장 어려웠던 일은 업무 범위에 대한 합의를 끌어내는 것이었습니다.
I started by talking to the people closest to the problem.|문제를 가장 가까이에서 겪는 사람들과 이야기하는 것부터 시작했습니다.
My contribution was to turn those concerns into a workable plan.|제가 기여한 부분은 그런 우려를 실행 가능한 계획으로 정리한 것입니다.
We tested the change on one shift before rolling it out.|전면 도입하기 전에 한 근무조에서 변경 사항을 시험했습니다.
I can talk through the trade-off I made there.|그때 어떤 선택을 했고 무엇을 포기했는지 설명드릴 수 있습니다.
I underestimated the time needed for training.|교육에 필요한 시간을 과소평가했습니다.
When I saw the delay, I reset expectations with the client.|지연을 확인하고 고객과 다시 가능한 일정을 맞췄습니다.
The outcome taught me to involve operations earlier.|그 경험으로 운영 팀을 더 일찍 참여시켜야 한다는 점을 배웠습니다.
I owned the analysis, while my colleague led implementation.|분석은 제가 맡았고 실행은 동료가 주도했습니다.
I didn't have formal authority over the other team.|다른 팀에 지시할 공식적인 권한은 없었습니다.
I built support by showing what the change would save each team.|변경하면 각 팀이 무엇을 절약할 수 있는지 보여주며 지지를 얻었습니다.
The feedback was mixed at first.|처음에는 반응이 엇갈렸습니다.
One suggestion from a frontline colleague changed my approach.|현장 동료 한 명의 제안이 제 접근 방식을 바꿨습니다.
We tracked repeat requests to see whether the fix lasted.|조치의 효과가 지속되는지 보려고 반복 요청을 추적했습니다.
Looking back, I'd make the ownership clearer from day one.|돌이켜 보면 첫날부터 담당을 더 분명히 정했을 겁니다.
That experience is directly relevant to the handoffs you described.|그 경험은 말씀하신 인계 업무와 직접 관련이 있습니다.
Would it help if I explained the decision in more detail?|그때의 결정을 조금 더 자세히 설명드릴까요?
I've brought a sample that shows how I structured the work.|업무를 어떻게 구성했는지 보여드릴 예시 자료를 가져왔습니다.
`,
  ),
  group(
    '인사·성장',
    '신입 동료의 첫 주 안내하기',
    '새로 입사한 동료가 팀의 일하는 방식을 익히고 질문할 수 있게 돕습니다.',
    `
What would help you settle in on your first day?|첫날 적응하는 데 어떤 도움이 필요하신가요?
I'll show you where our team keeps its working documents.|팀에서 업무 문서를 어디에 보관하는지 보여드릴게요.
Let's make sure you can open the shared folder.|공유 폴더가 열리는지 확인해 보죠.
Who have you had a chance to meet so far?|지금까지 어떤 분들과 인사를 나누셨나요?
I'll introduce you to the person who handles scheduling.|일정을 담당하는 분에게 소개해 드릴게요.
Feel free to sit in on our planning session.|저희 계획 회의에 편하게 참관하셔도 됩니다.
You can shadow me on the first customer call.|첫 고객 통화 때는 제가 하는 일을 옆에서 지켜보셔도 됩니다.
We'll debrief afterward while the details are fresh.|통화 내용이 생생할 때 바로 돌아보는 시간을 갖겠습니다.
There's no need to memorize every acronym this week.|이번 주에 약어를 전부 외울 필요는 없어요.
Which internal terms have been hard to follow?|팀에서 쓰는 용어 중 이해하기 어려웠던 게 있나요?
I can add that term to the team glossary.|그 용어를 팀 용어집에 추가해 둘게요.
Please tell me if any of the instructions are out of date.|안내 내용 중 오래돼서 실제와 다른 부분이 있다면 알려 주세요.
Block out some time to explore the tools on your own.|직접 도구를 살펴볼 시간을 일정에 따로 잡아 두세요.
Who would you go to if an urgent request came in?|긴급 요청이 들어오면 누구에게 먼저 이야기하시겠어요?
It's fine to ask the same question more than once.|같은 질문을 여러 번 해도 괜찮아요.
I'll be your first point of contact while you're finding your feet.|적응하는 동안에는 먼저 저에게 연락하시면 됩니다.
What's one thing you'd like to try independently next week?|다음 주에 혼자 해 보고 싶은 일 한 가지가 뭔가요?
Shall we check in at the end of your first shift?|첫 근무를 마칠 때 잠깐 이야기 나눌까요?
Which part of your setup still needs attention?|업무 환경에서 아직 준비가 필요한 부분이 있나요?
Thanks for spotting a gap in our onboarding guide.|신입 안내서에서 빠진 부분을 찾아주셔서 고마워요.
`,
  ),
  group(
    '인사·성장',
    '일대일 면담에서 도움 구하기',
    '부담이나 병목을 관리자에게 꺼내고 필요한 지원을 구체적으로 요청합니다.',
    `
Could we use part of our one-on-one to talk about workload?|이번 일대일 면담에서 업무량에 관해 잠깐 이야기할 수 있을까요?
I'm finding it hard to protect time for focused work.|한 가지 일에 집중할 시간을 확보하기가 어렵습니다.
The work is manageable until the urgent requests come in.|긴급 요청이 들어오기 전까지는 감당할 만합니다.
I'd appreciate your help deciding what can wait.|어떤 일은 미뤄도 될지 정하는 데 도움을 부탁드립니다.
Can I be candid about what's slowing me down?|무엇 때문에 진도가 안 나가는지 솔직하게 말씀드려도 될까요?
I'm spending more time coordinating than doing the actual analysis.|실제 분석보다 조율에 시간을 더 많이 쓰고 있습니다.
I need a clearer sense of where my authority ends.|제가 어디까지 결정할 수 있는지 더 명확히 알고 싶습니다.
Would you back me up if I declined that extra request?|추가 요청을 거절하면 제 결정을 지지해 주실 수 있을까요?
What would you like me to stop doing for now?|당분간 어떤 일을 멈추면 좋을까요?
I could use a second pair of eyes on this decision.|이 결정을 다른 분의 시각으로도 살펴봤으면 합니다.
Could we agree on a threshold for bringing issues to you?|어느 정도의 문제부터 보고드릴지 기준을 정할 수 있을까요?
The handoff is where I feel least confident.|제가 가장 자신 없는 부분은 인계 과정입니다.
Would you be willing to observe one of my calls?|제가 통화하는 것을 한 번 지켜봐 주실 수 있을까요?
I'd like feedback on how I explain delays.|지연을 설명하는 방식에 대해 피드백을 받고 싶습니다.
I don't need an answer now, but I'd value your perspective.|지금 답을 주실 필요는 없지만 어떻게 보시는지 듣고 싶습니다.
How do you handle conflicting requests from different leads?|여러 책임자의 요청이 충돌할 때 어떻게 대응하시나요?
Is there someone else I could learn that skill from?|그 기술을 배울 만한 다른 분이 있을까요?
Let's try that arrangement until our next check-in.|다음 면담 때까지 그 방식으로 해 보죠.
I'll keep a short log so we can see what changes.|무엇이 달라지는지 볼 수 있도록 간단히 기록해 두겠습니다.
I feel clearer about what to tackle first now.|이제 무엇부터 처리할지 더 분명해졌습니다.
`,
  ),
  group(
    '인사·성장',
    '관찰에 근거해 피드백 주기',
    '동료의 특정 행동과 영향을 연결해 다음에 시도할 개선을 제안합니다.',
    `
Have you got a moment for some feedback on the handoff?|인계 과정에 대한 피드백을 잠시 나눠도 될까요?
I'd like to focus on one thing I noticed in the call.|통화 중 제가 관찰한 한 가지에 집중하고 싶습니다.
You gave the customer time to finish explaining the issue.|고객이 문제를 끝까지 설명할 시간을 주셨습니다.
Your summary helped everyone agree on the next step.|정리해 주신 덕분에 모두가 다음 단계에 합의할 수 있었습니다.
When the figures changed, the update didn't reach the field team.|수치가 바뀌었는데 변경 내용이 현장 팀에는 전달되지 않았습니다.
They prepared the order using the earlier total.|그 팀은 이전 합계를 기준으로 주문을 준비했습니다.
How did the situation look from your side?|당시에는 상황이 어떻게 보이셨나요?
Was there context I didn't have at the time?|당시에 제가 모르던 사정이 있었나요?
What would make it easier to flag a change quickly?|변경 사항을 신속히 알리려면 무엇이 도움이 될까요?
Next time, could you put the revised figure in the subject line?|다음에는 제목에 바뀐 수치를 넣어 주실 수 있나요?
Would it help if I showed you an example?|제가 예를 하나 보여드리면 도움이 될까요?
I appreciate how you invited the quieter members to speak.|말수가 적은 구성원도 발언하도록 이끌어 주신 점이 좋았습니다.
That pause gave people time to think.|그때 잠깐 멈춰 주신 덕분에 생각할 시간이 생겼습니다.
One adjustment would make your recommendation easier to follow.|한 가지만 조정하면 제안하신 내용을 더 쉽게 따라갈 수 있을 것 같습니다.
Lead with the requested decision before giving the background.|배경부터 설명하기 전에 어떤 결정이 필요한지 먼저 말씀해 보세요.
How does that suggestion land with you?|그 제안이 어떻게 느껴지시나요?
I'd like to hear what you think would work better.|어떤 방식이 더 효과적일지 의견을 듣고 싶습니다.
Can we try that on the next round and compare notes?|다음번에 시도해 보고 각자 어땠는지 이야기해 볼까요?
I noticed a real improvement in how you handled questions today.|오늘 질문에 대응하신 방식이 눈에 띄게 좋아졌습니다.
Is there anything I could do differently when I give feedback?|제가 피드백을 드릴 때 다르게 하면 좋을 점이 있을까요?
`,
  ),
  group(
    '인사·성장',
    '평가 면담에서 성과와 기대 맞추기',
    '평가 기준을 사례와 연결하고 다음 기간의 기대 수준을 함께 확인합니다.',
    `
Which achievement would you most like to discuss today?|오늘 가장 이야기하고 싶은 성과는 무엇인가요?
I brought examples that show how my responsibilities have grown.|제 책임 범위가 어떻게 커졌는지 보여드릴 사례를 준비했습니다.
The original goal changed when the team was reorganized.|팀이 개편되면서 처음 목표가 바뀌었습니다.
How was that change reflected in the evaluation?|그 변화가 평가에는 어떻게 반영됐나요?
Which outcomes carried the most weight in my review?|제 평가에서 어떤 결과의 비중이 가장 컸나요?
Could you give me an example of work at the next level?|한 단계 높은 수준의 업무가 어떤 것인지 예를 들어 주실 수 있나요?
I see where my follow-through fell short.|제가 후속 조치를 충분히 하지 못한 부분을 알겠습니다.
I'd like to add some context to the missed deadline.|기한을 놓친 일에 대해 배경을 조금 덧붙이고 싶습니다.
We met the service target despite a temporary staffing gap.|일시적인 인력 공백에도 서비스 목표를 달성했습니다.
I want to recognize the colleagues who made that possible.|그 성과를 가능하게 한 동료들의 기여도 짚고 싶습니다.
Where do you see the biggest gap between my work and the expectations?|제 업무와 기대 수준 사이에 가장 큰 차이가 어디에 있다고 보시나요?
What would consistent performance look like in this area?|이 영역에서 꾸준히 성과를 낸다는 것은 구체적으로 어떤 모습인가요?
Could we agree on two observable signs of progress?|진전을 확인할 수 있는 구체적인 징후 두 가지를 정할까요?
I'd prefer feedback while the work is still in progress.|업무가 진행되는 중간에도 피드백을 받고 싶습니다.
What should I keep doing even as my priorities change?|우선순위가 달라져도 제가 계속해야 할 일은 무엇인가요?
Does my role description still reflect the work I'm doing?|현재 직무 설명이 제가 하는 일을 여전히 잘 반영하나요?
Could we put the revised expectations in writing?|조정한 기대 사항을 문서로 남길 수 있을까요?
I'll send a short summary of the goals we've agreed on.|합의한 목표를 간단히 정리해 보내드리겠습니다.
Can we review progress midway through the cycle?|평가 기간 중간에도 진행 상황을 검토할 수 있을까요?
What should I bring to that conversation as evidence?|그 면담에는 어떤 자료를 근거로 가져가면 될까요?
`,
  ),
  group(
    '인사·성장',
    '성장 기회와 멘토링 요청하기',
    '개발하고 싶은 역량을 실제 업무 기회와 연결하고 도움 줄 사람을 찾습니다.',
    `
I'd like to build experience leading a small project.|작은 프로젝트를 이끄는 경험을 쌓고 싶습니다.
Is there a stretch assignment that would suit my current skills?|제 현재 역량으로 도전해 볼 만한 과제가 있을까요?
What would I need to demonstrate before taking that on?|그 일을 맡기 전에 어떤 역량을 보여드려야 할까요?
Could I shadow someone during their next supplier review?|다음 공급사 평가 때 담당자 옆에서 과정을 지켜봐도 될까요?
Would you be open to mentoring me on stakeholder communication?|이해관계자와 소통하는 법에 대해 멘토링해 주실 의향이 있으신가요?
I can prepare specific questions to make good use of your time.|시간을 알차게 쓸 수 있도록 구체적인 질문을 준비하겠습니다.
Which skill would give me the greatest return for the effort?|노력한 만큼 가장 큰 효과를 볼 수 있는 역량은 무엇일까요?
What helped you get comfortable presenting to senior leaders?|경영진 앞에서 발표하는 데 익숙해지려면 무엇이 도움이 됐나요?
I'd like to practice the opening with you before the presentation.|발표 전에 도입부를 함께 연습해 보고 싶습니다.
Could I take the lead on one section of the next review?|다음 검토 회의에서 한 부분을 제가 주도해도 될까요?
I'd value a chance to work outside my usual function.|평소 제 직무를 벗어난 일을 해 볼 기회가 있으면 좋겠습니다.
Can we pair the course with a real piece of work?|교육 과정을 실제 업무와 연결할 수 있을까요?
What would make the training easier to apply back at work?|교육 내용을 현업에 적용하려면 무엇이 도움이 될까요?
I can share what I learn at our next team session.|다음 팀 모임에서 제가 배운 내용을 공유할 수 있습니다.
Could you introduce me to someone with experience in that area?|그 분야에 경험이 있는 분을 소개해 주시겠어요?
How should I prepare before reaching out to them?|그분에게 연락하기 전에 무엇을 준비하면 좋을까요?
I'd like to set a learning goal for the next quarter.|다음 분기의 학습 목표를 정하고 싶습니다.
What would be a realistic first step this month?|이번 달에 현실적으로 내디딜 수 있는 첫걸음이 뭘까요?
Could we revisit the plan after I've tried it in practice?|실제로 적용해 본 뒤 계획을 다시 살펴볼 수 있을까요?
Your advice helped me handle that conversation more confidently.|조언해 주신 덕분에 그 대화에 더 자신 있게 대응했습니다.
`,
  ),
  group(
    '인사·성장',
    '동료 사이의 갈등 풀기',
    '업무 방식이나 말투 때문에 생긴 마찰을 당사자끼리 해결할 때 씁니다.',
    `
Could we talk privately about what happened earlier?|아까 있었던 일에 관해 조용한 곳에서 이야기할 수 있을까요?
I think we left that discussion with different impressions.|그 논의를 마치고 서로 다르게 받아들인 것 같습니다.
I wanted to clear the air before our next shift together.|다음에 함께 근무하기 전에 오해를 풀고 싶었습니다.
What were you hoping I would do at that point?|그 상황에서 제가 어떻게 하기를 바라셨나요?
I took your comment as a request to stop the work.|저는 그 말씀을 일을 중단해 달라는 뜻으로 받아들였습니다.
That wasn't how I meant it to come across.|제 말이 그런 뜻으로 전달되기를 의도하지는 않았습니다.
I can see how my wording put you on the spot.|제가 쓴 표현 때문에 곤란하셨을 수 있겠네요.
I should have checked with you before changing the plan.|계획을 바꾸기 전에 먼저 확인했어야 했습니다.
I'm sorry I interrupted you in front of the team.|팀원들 앞에서 말씀을 끊어서 죄송합니다.
What would make it easier to raise concerns between us?|우리가 서로 우려를 더 편하게 이야기하려면 무엇이 필요할까요?
Could we agree to discuss sensitive feedback in private?|민감한 피드백은 따로 이야기하기로 할 수 있을까요?
I hear that predictability matters more to you than speed here.|이번 일에서는 속도보다 예측 가능성이 더 중요하다는 말씀이시군요.
We both want the handoff to go smoothly.|인계가 매끄럽게 되길 바라는 마음은 서로 같습니다.
Where can we give each other a little more flexibility?|어느 부분에서 서로 조금씩 융통성을 발휘할 수 있을까요?
Let's try a brief heads-up before either of us changes ownership.|앞으로 둘 중 누구든 담당을 바꾸기 전에 짧게 알려 보죠.
If we're still stuck, would you involve a neutral colleague?|계속 해결이 안 되면 중립적인 동료에게 함께 도움을 청할까요?
What should I do if the same tension comes up again?|같은 긴장감이 또 생기면 제가 어떻게 하면 좋을까요?
I appreciate you telling me directly.|직접 이야기해 주셔서 고맙습니다.
Are you comfortable with the way we've agreed to move forward?|앞으로 이렇게 하기로 한 방식에 동의하시나요?
Let's check in next week to see how this feels in practice.|실제로 해 보니 어떤지 다음 주에 다시 이야기해 보죠.
`,
  ),
  group(
    '인사·성장',
    '업무 기여 인정하고 공 돌리기',
    '성과를 낸 동료의 구체적인 행동을 언급하고 팀 안팎에 기여를 알립니다.',
    `
I wanted to call out the work you did behind the scenes.|보이지 않는 곳에서 해 주신 일을 짚고 넘어가고 싶었습니다.
Your careful notes made the transition much easier.|꼼꼼히 남겨 주신 기록 덕분에 인계가 훨씬 수월했습니다.
You spotted the issue before it reached the customer.|고객에게 영향을 주기 전에 문제를 발견해 주셨습니다.
That quick call saved the team a lot of rework.|빠르게 전화해 주신 덕분에 팀에서 많은 재작업을 줄였습니다.
I appreciated how calmly you handled a difficult question.|어려운 질문에도 침착하게 대응하신 점이 인상적이었습니다.
Could we acknowledge the night shift in the update?|소식을 전할 때 야간 근무조의 기여도 언급할 수 있을까요?
The credit for that idea belongs to our field coordinator.|그 아이디어의 공은 현장 코디네이터에게 있습니다.
I built on a suggestion that came from the support team.|지원 팀에서 나온 제안을 토대로 제가 발전시켰습니다.
Would you be comfortable if I mentioned your contribution by name?|기여하신 내용을 이름과 함께 언급해도 괜찮을까요?
I'd like your manager to know how much you helped.|얼마나 큰 도움을 주셨는지 관리자분께도 알리고 싶습니다.
You made space for a junior colleague to contribute.|경력이 짧은 동료도 기여할 수 있도록 기회를 마련해 주셨습니다.
Thank you for stepping in at such short notice.|갑작스러운 요청에도 나서 주셔서 감사합니다.
Your patience helped us work through the early mistakes.|인내심 있게 도와주신 덕분에 초반 실수를 해결해 나갈 수 있었습니다.
I know the extra coordination took time away from your usual work.|추가 조율 때문에 평소 업무에 쓸 시간이 줄었다는 점을 알고 있습니다.
Is there a way we can return the favor next month?|다음 달에 저희가 보답할 방법이 있을까요?
This result reflects several teams pulling together.|여러 팀이 힘을 합쳐 만들어 낸 결과입니다.
I'd like to hand over to the colleague who led the trial.|시범 운영을 이끈 동료에게 발언을 넘기고 싶습니다.
Can we include that achievement in the project recap?|프로젝트 정리에 그 성과도 담을 수 있을까요?
Your example gave the rest of us a useful standard to follow.|보여주신 사례가 다른 팀원들에게 좋은 기준이 됐습니다.
Thanks for following through after the project officially ended.|프로젝트가 공식적으로 끝난 뒤에도 끝까지 챙겨 주셔서 감사합니다.
`,
  ),
  group(
    '인사·성장',
    '휴가와 자리 비움 조율하기',
    '휴가·부재 일정을 조율하고 동료가 무리 없이 업무를 이어받게 합니다.',
    `
I'd like to request leave once the current review is complete.|이번 검토가 끝나면 휴가를 신청하고 싶습니다.
Would that week leave the team short of cover?|그 주에 제가 빠지면 팀의 대체 인력이 부족할까요?
I can move my leave by a day if there's a conflict.|일정이 겹치면 휴가를 하루 옮길 수 있습니다.
Who else is scheduled to be away during that period?|그 기간에 또 누가 자리를 비울 예정인가요?
I've checked the release calendar for major deadlines.|주요 마감일이 있는지 출시 일정을 확인했습니다.
Could you cover the morning check-in while I'm away?|제가 없는 동안 아침 점검 회의를 맡아 주실 수 있을까요?
I'll return the favor when you take your leave.|휴가 가실 때는 제가 대신 맡겠습니다.
I'll prepare a handover note before my last shift.|휴가 전 마지막 근무가 끝나기 전에 인계 메모를 준비하겠습니다.
Which tasks genuinely need attention during my absence?|제가 없는 동안 꼭 처리해야 할 일은 무엇인가요?
The routine reports can wait until I'm back.|정기 보고서는 제가 돌아온 뒤 처리해도 됩니다.
Please route urgent approvals to my delegate.|긴급 승인 요청은 제 대리인에게 보내 주세요.
Does my backup have the access needed to approve requests?|제 대체 담당자에게 요청을 승인할 권한이 있나요?
I'll let the external partners know who to contact.|외부 파트너에게 어느 분에게 연락하면 되는지 알리겠습니다.
My out-of-office message will include the return date.|부재중 안내에 복귀일을 넣겠습니다.
I won't be checking work messages while I'm on leave.|휴가 중에는 업무 메시지를 확인하지 않을 예정입니다.
Can we avoid booking the review on my first morning back?|복귀 첫날 오전은 피해서 검토 회의를 잡을 수 있을까요?
What changed while I was out?|제가 자리를 비운 사이 달라진 일이 있나요?
Which of the open requests needs my attention first?|미처리 요청 중 제가 무엇부터 챙겨야 할까요?
Thanks for keeping things moving while I was away.|제가 없는 동안 업무를 진행해 주셔서 감사합니다.
I'll take ownership back once we've compared handover notes.|인계 메모를 함께 확인한 뒤 제가 다시 업무를 맡겠습니다.
`,
  ),
];
