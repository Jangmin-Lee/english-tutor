// Original English utterances with Korean meanings, organized by workplace situation.
function situation(category, title, context, rows) {
  return {
    category,
    title,
    context,
    phrases: rows
      .trim()
      .split('\n')
      .map(row => row.split('|')),
  };
}

export default [
  situation(
    '프로젝트',
    '착수 전 성공 기준 정하기',
    '새 과제를 맡아 누가 어떤 결과를 기대하는지 확인할 때 씁니다.',
    `What problem are we trying to solve?|우리가 해결하려는 문제는 무엇인가요?
Who will use the first version?|첫 버전은 누가 사용하나요?
What would a good outcome look like for them?|그분들 입장에서 어떤 결과가 나오면 좋을까요?
Let's agree on a measurable goal.|측정할 수 있는 목표를 정합시다.
What prompted this request?|어떤 계기로 이 요청이 나왔나요?
Is there a deadline we can't move?|조정할 수 없는 마감일이 있나요?
How much flexibility do we have on cost?|비용은 얼마나 조정할 수 있나요?
Which assumptions should we test first?|어떤 가정부터 검증할까요?
I'd like to see how people handle this today.|지금은 사람들이 이 일을 어떻게 처리하는지 보고 싶어요.
Who signs off on the final result?|최종 결과는 누가 승인하나요?
Can we see an example of a successful outcome?|성공적인 결과의 예를 볼 수 있을까요?
Let's put the goal in the team's own words.|목표를 우리 팀의 말로 풀어 봅시다.
Are we replacing an existing process?|기존 절차를 대체하는 건가요?
Where does this work fit into the bigger plan?|이 일이 전체 계획에서 어떤 역할을 하나요?
What would make this project worth the investment?|어떤 성과가 있어야 이 프로젝트에 투자한 보람이 있을까요?
I'd like to separate requirements from preferences.|반드시 필요한 조건과 선호 사항을 구분하고 싶습니다.
Who should we hear from before we start?|시작하기 전에 누구의 의견을 들어야 할까요?
Could we start with a small trial?|소규모 시험 운영으로 시작할 수 있을까요?
Let's write down what we know so far.|지금까지 파악한 내용을 기록해 둡시다.
I'll send the agreed goals to the sponsor.|합의한 목표를 프로젝트 후원자에게 보내겠습니다.`,
  ),
  situation(
    '프로젝트',
    '범위 변경 검토하기',
    '진행 중에 기능이나 산출물이 추가될 때 기존 약속과 영향을 조율합니다.',
    `Does this fall within the original scope?|이 내용은 원래 범위에 포함되나요?
What's driving the change in scope?|범위를 바꾸려는 이유가 무엇인가요?
That addition would affect the delivery date.|그 항목을 추가하면 납기에도 영향이 있습니다.
Which existing item could we drop to make room?|이걸 넣으려면 기존 항목 중 무엇을 뺄 수 있을까요?
Let's estimate the extra work before we commit.|약속하기 전에 추가 작업량부터 산정합시다.
Could this wait until the next release?|이건 다음 출시 때까지 미룰 수 있을까요?
We've covered the core use case already.|핵심 사용 사례는 이미 반영했습니다.
Is this a new requirement or a clarification?|새 요구 사항인가요, 기존 내용을 명확히 한 건가요?
The original estimate didn't include training.|최초 견적에는 교육이 포함되지 않았습니다.
Can we deliver the essentials within the current budget?|현재 예산으로 꼭 필요한 부분을 제공할 수 있을까요?
I'd keep the custom reports out of this phase.|맞춤 보고서는 이번 단계에서 제외하면 좋겠습니다.
Let's record who approved the change.|누가 변경을 승인했는지 남겨 둡시다.
What happens if we leave this out?|이걸 빼면 어떤 문제가 생기나요?
We can revisit that once the pilot is over.|시범 운영이 끝나면 다시 검토할 수 있습니다.
That would turn a minor update into a redesign.|그렇게 하면 소규모 수정이 전면 재설계로 바뀝니다.
How often would someone actually use this feature?|실제로 이 기능을 얼마나 자주 사용할까요?
I can price the two options separately.|두 가지 방안의 비용을 따로 산출할 수 있습니다.
What's the smallest change that would meet the need?|필요를 충족할 수 있는 최소한의 변경은 무엇인가요?
We've set that request aside for now.|그 요청은 일단 보류해 두었습니다.
I'll update the scope once we have approval.|승인이 나면 작업 범위를 갱신하겠습니다.`,
  ),
  situation(
    '프로젝트',
    '작업 순서와 의존성 정하기',
    '한 팀의 결과를 기다려야 하는 작업을 찾아 일정표에 반영합니다.',
    `What needs to happen before testing can start?|테스트를 시작하려면 무엇이 먼저 끝나야 하나요?
Can any of these tasks run in parallel?|이 작업 중 동시에 진행할 수 있는 게 있나요?
We're waiting on the final floor plan.|최종 평면도를 기다리고 있습니다.
Which task is holding up the rest?|어떤 작업 때문에 나머지가 지연되고 있나요?
Let's work backward from the launch date.|출시일에서 거꾸로 일정을 잡아 봅시다.
The copy has to be ready before translation.|번역에 들어가기 전에 문안이 완성되어야 합니다.
Who owns the dependency on the finance team?|재무팀 협조가 필요한 부분은 누가 챙기나요?
We can use a sample file in the meantime.|그동안은 샘플 파일을 사용해도 됩니다.
Please flag anything that relies on an outside vendor.|외부 업체에 의존하는 항목이 있으면 표시해 주세요.
When will the test environment be available?|테스트 환경은 언제 사용할 수 있나요?
I'd allow some time for the approval cycle.|승인 절차에 걸리는 시간도 반영하면 좋겠습니다.
We can draft the guide while the design is in review.|디자인을 검토하는 동안 안내서 초안을 쓸 수 있습니다.
A delay here would push back both milestones.|여기서 지연되면 두 단계의 완료 시점이 모두 밀립니다.
Do we need the full dataset to get started?|시작하려면 전체 데이터가 있어야 하나요?
There's a handoff between design and procurement.|디자인팀에서 구매팀으로 넘겨야 하는 단계가 있습니다.
Let's add a checkpoint before the order goes in.|주문을 넣기 전에 확인 단계를 추가합시다.
Can we break that dependency?|그 작업을 기다리지 않고 진행할 방법이 있을까요?
I'll mark the critical path on the schedule.|일정표에 전체 완료일을 좌우하는 작업 경로를 표시하겠습니다.
We have a short window between the two deliveries.|두 납품 사이에 활용할 수 있는 시간이 짧습니다.
Who needs a heads-up when this step is done?|이 단계가 끝나면 누구에게 알려야 하나요?`,
  ),
  situation(
    '프로젝트',
    '비현실적인 납기 조정하기',
    '요청받은 날짜를 맞추기 어려울 때 근거와 대안을 함께 제시합니다.',
    `When would you like to see a draft ahead of final delivery?|최종본에 앞서 초안은 언제까지 필요하신가요?
We'd need another reviewer to hit that date.|그날에 맞추려면 검토자가 한 명 더 필요합니다.
What's behind the Friday deadline?|금요일로 마감을 정한 이유가 있나요?
I can send a preview before the full handover.|전체 인계 전에 미리 보실 수 있는 버전을 보내겠습니다.
The supplier needs two full business days.|공급업체는 영업일 기준으로 꼬박 이틀이 필요합니다.
Could we agree on a delivery window?|납품 가능한 기간을 정해도 될까요?
We're running about a week behind schedule.|예정보다 일주일가량 늦어지고 있습니다.
Is there any room to move the review date?|검토일을 조정할 여지가 있나요?
We used up our buffer during testing.|테스트하면서 여유 일정을 다 썼습니다.
I'd rather give you a date I can stand behind.|제가 책임질 수 있는 날짜를 말씀드리고 싶습니다.
What could we release safely by then?|그때까지 무리 없이 공개할 수 있는 범위는 어디까지인가요?
If we skip the trial, we'll learn about problems later.|시험 운영을 건너뛰면 문제를 나중에야 알게 됩니다.
Can we stagger the deliveries?|납품을 몇 차례로 나눌 수 있을까요?
We've brought the first review forward.|첫 검토 일정을 앞당겼습니다.
The revised timeline includes time for corrections.|수정 일정에는 오류를 바로잡을 시간도 포함했습니다.
Is the event date already public?|행사 날짜가 이미 공개됐나요?
I'll confirm the new date after checking capacity.|가용 인력을 확인한 뒤 새 일정을 확정하겠습니다.
We can make that date if the scope stays fixed.|범위가 그대로라면 그 날짜를 맞출 수 있습니다.
Please let me know if the earlier slot opens up.|더 이른 시간에 자리가 나면 알려 주세요.
Let's avoid scheduling the cutover over a holiday.|휴일에 시스템 전환 일정이 걸리지 않게 합시다.`,
  ),
  situation(
    '프로젝트',
    '업무량과 인력 배분하기',
    '특정 인원에게 일이 몰릴 때 가능한 시간과 필요한 기술을 기준으로 나눕니다.',
    `Who has room to take this on?|이 일을 맡을 여력이 있는 분이 있나요?
I'm at capacity through Wednesday.|수요일까지는 업무 일정이 꽉 차 있습니다.
Which part needs a specialist?|어느 부분에 전문가가 필요한가요?
We can split the work by region.|지역별로 업무를 나눌 수 있습니다.
How much time can you set aside each week?|매주 시간을 얼마나 따로 낼 수 있나요?
Let's pair someone new with an experienced reviewer.|신입 담당자와 숙련된 검토자를 한 조로 배정합시다.
Who's covering your tasks while you're away?|자리를 비우는 동안 업무는 누가 대신 맡나요?
That team is also supporting the rollout.|그 팀은 도입 작업도 지원하고 있습니다.
Can we borrow a designer for the first sprint?|첫 작업 주기 동안 디자이너 한 분의 지원을 받을 수 있을까요?
I'd move routine requests off her plate.|그분이 맡은 반복 요청은 다른 사람에게 넘기면 좋겠습니다.
Which work can pause without affecting customers?|고객에게 영향 없이 잠시 멈출 수 있는 일은 무엇인가요?
I can handle the follow-up if you lead the call.|통화를 주도해 주시면 후속 조치는 제가 맡겠습니다.
The estimate assumes one person working full time.|이 산정치는 한 사람이 전담한다는 전제입니다.
Have we accounted for planned leave?|예정된 휴가도 반영했나요?
Let's reserve some capacity for urgent fixes.|긴급 수정에 쓸 인력을 일부 남겨 둡시다.
Training someone now would ease the load later.|지금 누군가를 교육해 두면 나중에 부담을 덜 수 있습니다.
Do both reviewers need to check every item?|모든 항목을 검토자 두 명이 다 확인해야 하나요?
There's more coordination work than we expected.|조율에 드는 일이 예상보다 많습니다.
I can take the smaller tasks while I get up to speed.|업무에 익숙해지는 동안 작은 일부터 맡을 수 있습니다.
Let's check workloads before assigning the next batch.|다음 작업을 배정하기 전에 각자의 업무량을 확인합시다.`,
  ),
  situation(
    '프로젝트',
    '진척과 장애 요인 보고하기',
    '정기 현황 공유에서 끝난 일과 막힌 일, 필요한 도움을 짧게 전달합니다.',
    `The prototype is ready for an internal review.|시제품은 내부 검토를 받을 준비가 됐습니다.
We're on track for the first milestone.|첫 번째 주요 목표는 예정대로 달성할 전망입니다.
What's changed since the last update?|지난번 현황 공유 이후 무엇이 달라졌나요?
The build is complete, but the checks are still running.|빌드는 끝났고 점검은 아직 진행 중입니다.
Which blocker needs my attention today?|오늘 제가 챙겨야 할 장애 요인은 무엇인가요?
We got the access we needed this morning.|오늘 아침 필요한 접근 권한을 받았습니다.
I'm still waiting for a decision on the layout.|배치안에 대한 결정을 아직 기다리고 있습니다.
Could you help us get a response from legal?|법무팀에서 답변을 받을 수 있게 도와주시겠어요?
Most of the open items are small fixes.|아직 남은 항목은 대부분 간단한 수정입니다.
This is the first week we've fallen behind.|이번 주에 처음으로 일정이 늦어졌습니다.
I have a workaround, but it takes manual effort.|우회 방법은 있지만 직접 손봐야 합니다.
There's nothing you need to approve today.|오늘 승인하셔야 할 사항은 없습니다.
I'll flag any change to the delivery forecast.|예상 납기에 변동이 생기면 알려드리겠습니다.
We've closed the issue that stopped testing.|테스트를 막고 있던 문제를 해결했습니다.
Do you need a written update before the check-in?|정기 점검 전에 서면 현황이 필요하신가요?
The remaining work is mostly outside our team.|남은 작업은 대부분 다른 팀 소관입니다.
We're past the halfway point on installation.|설치 작업이 절반을 넘었습니다.
Can you put a date against each open item?|미완료 항목마다 예정일을 적어 주시겠어요?
The progress figure excludes work still under review.|진척 수치에는 검토 중인 작업이 빠져 있습니다.
Let's make the request for help more specific.|어떤 도움이 필요한지 더 구체적으로 써 봅시다.`,
  ),
  situation(
    '프로젝트',
    '위험에 대비해 대안 정하기',
    '가능한 문제가 현실화되기 전에 발생 조건과 대응 담당자를 정합니다.',
    `What's the most likely point of failure?|문제가 생길 가능성이 가장 높은 곳은 어디인가요?
How much notice would we get if the shipment slipped?|배송이 지연되면 얼마나 일찍 알 수 있나요?
Let's agree on a trigger for the backup plan.|어떤 상황에서 예비 계획을 가동할지 정합시다.
Could we hold the old system in reserve?|기존 시스템을 예비용으로 남겨 둘 수 있을까요?
What's our exposure if the partner pulls out?|협력사가 빠지면 우리가 얼마나 영향을 받나요?
I suggest we test the fallback before launch.|출시 전에 대체 방안을 시험해 보면 좋겠습니다.
That risk has become more likely this week.|이번 주 들어 그 위험의 발생 가능성이 높아졌습니다.
Who will watch for the early warning signs?|누가 초기 경고 신호를 살펴볼 건가요?
We don't have a second source for that part.|그 부품은 다른 공급처가 없습니다.
Can we reduce the impact even if we can't prevent it?|발생을 막기 어렵더라도 피해를 줄일 수 있을까요?
Let's keep a reserve for unexpected shipping costs.|예상치 못한 운송비에 대비해 예비비를 남겨 둡시다.
What would force us to postpone the launch?|어떤 일이 생기면 출시를 미뤄야 하나요?
We've accepted that risk for the trial period.|시험 기간에는 그 위험을 감수하기로 했습니다.
The contingency depends on having trained staff available.|대비책을 실행하려면 교육받은 직원이 대기하고 있어야 합니다.
When should we escalate this to the sponsor?|어느 시점에 후원자에게 이 문제를 알려야 하나요?
Can we rehearse the recovery steps?|복구 절차를 미리 연습해 볼 수 있을까요?
A smaller pilot would limit the downside.|시범 운영 규모를 줄이면 문제가 생겼을 때 피해를 제한할 수 있습니다.
Let's give each risk a named owner.|위험 항목마다 담당자를 명시합시다.
How long can we operate in backup mode?|예비 방식으로 얼마 동안 운영할 수 있나요?
We've ruled out that scenario for this release.|이번 출시에서는 그 시나리오가 발생할 가능성을 배제했습니다.`,
  ),
  situation(
    '프로젝트',
    '시험 운영과 피드백 모으기',
    '소규모 사용자와 새 절차를 시험하면서 관찰할 점을 맞춥니다.',
    `How will we select the pilot group?|시범 운영 참가자는 어떻게 선정하나요?
Let's include a team that works the late shift.|늦은 교대 근무를 하는 팀도 포함합시다.
What should participants try on day one?|첫날 참가자들은 어떤 작업을 해 보면 되나요?
Can someone observe without stepping in?|개입하지 않고 과정을 지켜볼 분이 있나요?
Please note where people hesitate.|사용자들이 어느 지점에서 망설이는지 기록해 주세요.
How did the trial compare with your usual routine?|평소 하던 방식과 비교해 시범 운영은 어땠나요?
We saw the same issue at two sites.|두 현장에서 같은 문제가 나타났습니다.
Did anyone abandon the task halfway through?|작업을 하다가 중간에 포기한 분이 있었나요?
Let's separate first impressions from recurring problems.|첫인상과 반복되는 문제를 나눠서 봅시다.
What instructions did people have to read twice?|사람들이 두 번 읽어야 했던 안내는 어떤 것이었나요?
We should try this on a busy day as well.|바쁜 날에도 시험해 봐야겠습니다.
Is the sample broad enough for this decision?|이 결정을 내리기에 참여자 구성이 충분히 다양한가요?
Who can verify that the fix works in practice?|현장에서 수정 사항이 효과가 있는지 누가 확인해 줄 수 있나요?
We're extending the pilot to cover month-end.|월말 상황까지 보려고 시범 운영을 연장합니다.
Can we collect feedback while the details are fresh?|기억이 생생할 때 의견을 받을 수 있을까요?
Participants needed help finding the next step.|참가자들은 다음 단계를 찾을 때 도움이 필요했습니다.
What's one thing you'd keep from the trial?|시범 운영에서 계속 유지하고 싶은 점 한 가지는 무엇인가요?
Let's check whether the improvement holds up at scale.|규모를 키워도 개선 효과가 유지되는지 확인합시다.
We have enough feedback to revise the instructions.|안내문을 수정할 만큼 의견이 모였습니다.
I'll share what changed as a result of the pilot.|시범 운영 결과 무엇을 바꿨는지 공유하겠습니다.`,
  ),
  situation(
    '프로젝트',
    '출시 여부와 전환 시점 정하기',
    '새 서비스를 공개하기 직전에 중단 기준과 현장 준비 상태를 확인합니다.',
    `Are all the launch checks complete?|출시 전 점검은 모두 끝났나요?
Which issues would prevent us from going live?|어떤 문제가 있으면 서비스를 시작할 수 없나요?
Is the support team ready to take calls?|지원팀은 문의 전화를 받을 준비가 됐나요?
Let's start with a limited release.|제한된 범위에서 먼저 출시합시다.
Do we need to notify customers before the switch?|전환 전에 고객에게 알려야 하나요?
Who has the final say on going live?|정식 가동 여부는 누가 최종 결정하나요?
Can we reverse the change without losing orders?|주문을 잃지 않고 변경을 되돌릴 수 있을까요?
I'll stay online through the cutover.|전환이 끝날 때까지 접속해 있겠습니다.
What are we watching in the first hour?|첫 한 시간 동안 무엇을 살펴보나요?
The release notes are ready to publish.|변경 사항 안내를 게시할 준비가 됐습니다.
Have the new links been tested from outside the office?|사무실 외부에서도 새 링크를 시험해 봤나요?
Let's pause the rollout at the current level.|현재 적용 범위에서 확대를 잠시 멈춥시다.
We're keeping the old checkout open overnight.|밤사이에는 기존 결제 창구도 열어 둡니다.
Who can reach the on-call engineer?|당직 엔지니어에게 연락할 수 있는 분이 누구인가요?
Can we move the maintenance window to a quieter period?|점검 시간을 이용이 적은 때로 옮길 수 있을까요?
We have clearance to enable the new workflow.|새 업무 절차를 적용해도 된다는 승인을 받았습니다.
The handover starts once traffic has settled.|이용량이 안정되면 인계를 시작합니다.
Please hold off on the announcement until I confirm.|제가 확인할 때까지 공지를 보류해 주세요.
What's the last safe point to roll back?|안전하게 원래대로 되돌릴 수 있는 마지막 시점은 언제인가요?
We've completed the switch and resumed normal service.|전환을 마치고 정상 서비스를 재개했습니다.`,
  ),
  situation(
    '프로젝트',
    '종료와 사후 검토하기',
    '과제를 마무리하며 유지할 방식과 다음 프로젝트에서 바꿀 점을 남깁니다.',
    `Did we deliver what the sponsor originally asked for?|후원자가 처음 요청한 결과를 제공했나요?
Which part took longer than we estimated?|어느 부분이 예상보다 오래 걸렸나요?
What surprised us during delivery?|진행 과정에서 예상 밖이었던 점은 무엇인가요?
Could the next team reuse this checklist?|다음 팀이 이 점검표를 다시 쓸 수 있을까요?
Who takes ownership after the project closes?|프로젝트가 끝난 뒤에는 누가 관리하나요?
Let's archive the final files in one place.|최종 파일을 한곳에 보관합시다.
What would we do differently with the same budget?|같은 예산으로 다시 한다면 무엇을 다르게 할까요?
We still owe the client a closing report.|아직 고객에게 마무리 보고서를 전달해야 합니다.
Which shortcut created more work later?|시간을 아끼려던 방법 중 나중에 일을 늘린 것은 무엇인가요?
I want to capture the reasoning while we remember it.|기억이 날 때 결정의 배경을 남겨 두고 싶습니다.
Do we have written acceptance from the client?|고객으로부터 서면 인수 확인을 받았나요?
Let's release any resources we're no longer using.|더 이상 사용하지 않는 자원을 반납합시다.
What support did we underestimate?|어떤 지원이 얼마나 필요한지 과소평가했나요?
The final spend came in below forecast.|최종 지출은 예상보다 적었습니다.
Can we turn that lesson into a specific action?|그 교훈을 구체적인 행동으로 옮길 수 있을까요?
Which decisions should stay visible to the operations team?|운영팀이 계속 볼 수 있게 남겨야 할 결정은 무엇인가요?
We need an owner for the remaining defects.|남은 결함을 맡아 처리할 담당자가 필요합니다.
What evidence shows the handover is complete?|인계가 완료됐다는 근거는 무엇인가요?
I'll check back after the first month of use.|사용을 시작한 지 한 달 뒤에 다시 확인하겠습니다.
Thank you for seeing this through to the end.|마지막까지 맡아서 마무리해 주셔서 감사합니다.`,
  ),
  situation(
    '업무 운영',
    '교대 근무 인계하기',
    '퇴근 전에 다음 근무자가 알아야 할 현황과 주의 사항을 알립니다.',
    `Here's what changed during my shift.|제 근무 시간에 바뀐 사항입니다.
The front desk has the spare keys.|예비 열쇠는 안내 데스크에 있습니다.
We haven't heard back from the night supervisor yet.|야간 책임자에게서는 아직 답이 없습니다.
Please keep an eye on the loading bay.|하역장 상황을 살펴봐 주세요.
The last pickup has already left.|마지막 수거 차량은 이미 출발했습니다.
Which calls do I need to return?|제가 다시 걸어야 할 전화가 어떤 건가요?
The morning crew will finish the count.|수량 확인은 오전 근무조가 마무리합니다.
I reset the counter after the last batch.|마지막 물량 처리 후 계수기를 초기화했습니다.
There's one visitor still signed in.|아직 퇴실 처리가 안 된 방문자가 한 분 있습니다.
I've left a note beside the faulty scanner.|고장 난 스캐너 옆에 메모를 붙여 뒀습니다.
Do we have cover for the lunch break?|점심시간에 대신 맡아 줄 사람이 있나요?
Nothing urgent came in after closing.|마감 이후에는 긴급 요청이 없었습니다.
Please call me if the same warning comes up again.|같은 경고가 다시 뜨면 전화해 주세요.
Where did you leave the incident log?|이상 상황 기록은 어디에 두셨나요?
The delivery driver knows to use the side entrance.|배송 기사님께 옆 출입구를 이용하라고 안내했습니다.
Can you take over the radio from here?|이제부터 무전기를 맡아 주시겠어요?
The priority items are on the top shelf.|우선 처리할 물품은 맨 위 선반에 있습니다.
I haven't signed off on the last inspection.|마지막 점검은 아직 제가 승인하지 않았습니다.
Is there anything I should pass to the weekend team?|주말 근무팀에 전달할 사항이 있을까요?
Let's check the log together before I leave.|제가 가기 전에 기록을 같이 확인합시다.`,
  ),
  situation(
    '업무 운영',
    '요청 접수와 우선순위 분류하기',
    '여러 문의가 한꺼번에 들어올 때 영향과 긴급도를 확인해 배정합니다.',
    `How many people are affected by this request?|이 요청과 관련해 영향을 받는 사람이 몇 명인가요?
Has someone already opened a ticket for this?|이미 이 건으로 접수된 문의가 있나요?
I'll link this to the original request.|이 건을 원래 요청에 연결하겠습니다.
Is work completely blocked or just slower than usual?|업무가 완전히 막혔나요, 평소보다 느려졌나요?
Could you include the exact message you saw?|보신 문구를 정확히 적어 주시겠어요?
Let's route billing questions to accounts.|청구 관련 문의는 회계 담당에게 배정합시다.
We handle requests in the order they arrive.|요청은 접수된 순서대로 처리합니다.
This one qualifies for urgent handling.|이 건은 긴급 처리 대상입니다.
What's the best way to reach the person who reported it?|신고한 분께 어떻게 연락하면 가장 빠를까요?
I've assigned the ticket to the facilities team.|해당 건을 시설팀에 배정했습니다.
Please confirm which location needs assistance.|어느 지점에 지원이 필요한지 확인해 주세요.
Can you attach a photo showing the damage?|손상된 부분이 보이는 사진을 첨부해 주시겠어요?
This request is missing a contact number.|이 요청에는 연락처가 빠져 있습니다.
I'll keep the ticket open until you confirm.|확인해 주실 때까지 접수 건을 열어 두겠습니다.
Which cases have been waiting the longest?|가장 오래 대기 중인 건은 무엇인가요?
Let's clear the quick fixes before lunch.|점심 전에 간단히 해결할 수 있는 건을 처리합시다.
That needs a site visit to assess.|그 건은 현장에 가서 확인해야 합니다.
Please use the same ticket for follow-up questions.|추가 질문은 같은 접수 건에 남겨 주세요.
We can lower the priority now that service is back.|서비스가 복구됐으니 우선순위를 낮춰도 됩니다.
Has the person who raised this confirmed it's resolved?|요청한 분이 해결됐다고 확인하셨나요?`,
  ),
  situation(
    '업무 운영',
    '재고 수량 맞추기',
    '창고의 실물 수량과 재고 기록이 다를 때 원인을 확인합니다.',
    `How many units are physically on the shelf?|선반에 실제로 제품이 몇 개 있나요?
The system shows more stock than we can find.|시스템 수량이 실제로 찾은 재고보다 많습니다.
Was the last return put back into inventory?|마지막 반품분을 재고에 다시 반영했나요?
Let's count the sealed boxes separately.|밀봉된 상자는 따로 셉시다.
Can you check the overflow storage area?|추가 보관 구역도 확인해 주시겠어요?
A damaged unit shouldn't count as available.|파손품은 사용 가능한 재고에 포함하면 안 됩니다.
When was this item last counted?|이 품목은 마지막으로 언제 수량을 확인했나요?
We have enough stock to cover today's orders.|오늘 주문을 처리할 재고는 충분합니다.
Please record the batch number from the label.|라벨에 적힌 제조 로트 번호를 기록해 주세요.
Are any of these units reserved for another order?|이 중 다른 주문용으로 확보해 둔 물량이 있나요?
I'd check the transfer records before adjusting the total.|합계를 수정하기 전에 이동 기록부터 확인하겠습니다.
Can we set a reorder point for this item?|이 품목의 재주문 기준 수량을 정할 수 있을까요?
The shipment arrived after the stock count.|재고 조사가 끝난 뒤에 물건이 도착했습니다.
We're down to our last unopened carton.|뜯지 않은 상자가 이제 하나 남았습니다.
Please rotate the older stock to the front.|오래된 재고가 먼저 나가게 앞으로 옮겨 주세요.
The barcode belongs to a different size.|이 바코드는 다른 규격의 제품에 해당합니다.
Who can authorize a stock adjustment?|재고 수량 조정은 누가 승인할 수 있나요?
Let's label the items we're holding for inspection.|검사를 위해 보류한 물품에는 표시를 합시다.
Can the other branch spare a few units?|다른 지점에 일부 내줄 수 있는 재고가 있나요?
The recount matches the warehouse record.|다시 세어 보니 창고 기록과 일치합니다.`,
  ),
  situation(
    '업무 운영',
    '배송 추적과 일정 확인하기',
    '출고 뒤 물류 흐름을 확인하고 수취인과 도착 일정을 맞춥니다.',
    `Has the carrier collected the shipment?|운송사가 화물을 수거했나요?
Which tracking number covers the second box?|두 번째 상자에 해당하는 운송장 번호는 무엇인가요?
The parcel is waiting for customs clearance.|소포는 통관을 기다리고 있습니다.
Can the driver call before arriving?|기사님이 도착하기 전에 전화해 주실 수 있나요?
This address doesn't accept deliveries after five.|이 주소에서는 다섯 시 이후에 물건을 받을 수 없습니다.
Part of the order is arriving separately.|주문한 물품 중 일부는 따로 도착합니다.
Could you confirm the loading dock number?|하역장 번호를 확인해 주시겠어요?
Do we have proof of delivery?|배송 완료를 확인할 자료가 있나요?
The tracking page hasn't updated since collection.|수거 이후 배송 조회 정보가 갱신되지 않았습니다.
Who signed for the package at reception?|접수처에서 누가 서명하고 소포를 받았나요?
Please keep the packaging until we've inspected the goods.|물품을 검사할 때까지 포장을 보관해 주세요.
Can we redirect the shipment while it's in transit?|운송 중에 배송지를 바꿀 수 있을까요?
The heavier items need a separate pallet.|무거운 물품은 별도 팔레트에 실어야 합니다.
Our receiving team needs an arrival window.|입고팀에 예상 도착 시간대를 알려 줘야 합니다.
What paperwork should travel with the goods?|물품에 어떤 서류를 동봉해야 하나요?
The label is correct, but the delivery note is missing.|라벨은 맞는데 납품서가 없습니다.
There's a handling fee for oversized parcels.|규격을 넘는 소포에는 취급 수수료가 붙습니다.
Could we combine both orders into one shipment?|두 주문을 한 번에 배송해도 될까요?
The driver reported that nobody was at the site.|기사님 말씀이 현장에 아무도 없었다고 합니다.
Let's arrange another delivery attempt.|재배송 일정을 잡읍시다.`,
  ),
  situation(
    '업무 운영',
    '시설 고장 접수하기',
    '장비나 시설의 상태를 설명하고 점검과 임시 조치를 요청합니다.',
    `The printer jams every time we use the lower tray.|아래쪽 급지함을 쓸 때마다 프린터에 종이가 걸립니다.
When did you first notice the leak?|누수를 처음 발견한 게 언제인가요?
Does the fault affect both workstations?|두 작업대 모두에 이상이 있나요?
Please put an out-of-service sign on the machine.|기계에 사용 중지 안내를 붙여 주세요.
Is there another room we can use today?|오늘 쓸 수 있는 다른 공간이 있나요?
The badge reader works intermittently.|출입증 판독기가 됐다 안 됐다 합니다.
Can maintenance attend before opening time?|개장 전에 보수 담당자가 올 수 있나요?
We heard a new noise when the fan started.|팬이 돌아가기 시작할 때 평소와 다른 소리가 났습니다.
I'll meet the technician at the main entrance.|정문에서 기술자를 맞이하겠습니다.
Please keep the walkway clear during repairs.|수리 중에는 통로를 비워 두세요.
The display is blank even though the power light is on.|전원 표시등은 켜져 있는데 화면은 비어 있습니다.
How long will the area be closed off?|이 구역은 얼마나 오래 출입이 제한되나요?
The temporary fix should last until the part arrives.|부품이 올 때까지는 임시 조치로 버틸 수 있을 겁니다.
Could you log the serial number for the repair?|수리를 위해 일련번호를 기록해 주시겠어요?
Is the repair covered under the service agreement?|이 수리는 유지보수 계약에 포함되나요?
We may need to reschedule the room bookings.|회의실 예약 일정을 바꿔야 할 수도 있습니다.
What checks are needed before we reopen?|다시 개방하기 전에 어떤 점검이 필요한가요?
Please tell reception which entrance is available.|이용 가능한 출입구를 안내 데스크에 알려 주세요.
The technician replaced the faulty sensor.|기술자가 고장 난 센서를 교체했습니다.
Can you confirm the equipment is back in use?|장비를 다시 사용할 수 있는지 확인해 주시겠어요?`,
  ),
  situation(
    '업무 운영',
    '지출 증빙과 정산하기',
    '경비 청구에 필요한 증빙과 비용 귀속을 확인합니다.',
    `Which cost center should I charge this to?|이 비용은 어느 부서 예산으로 처리해야 하나요?
Can you send an itemized receipt?|항목별 내역이 나온 영수증을 보내 주시겠어요?
The total includes a refundable deposit.|합계에 돌려받을 수 있는 보증금이 포함돼 있습니다.
I paid for the taxi on my personal card.|택시비는 제 개인 카드로 냈습니다.
Do I need separate approval for the upgrade?|상위 등급으로 바꾸려면 별도 승인이 필요한가요?
Please list the attendees for the business lunch.|업무상 점심 식사에 참석한 사람들을 적어 주세요.
Which exchange rate should I use for the claim?|경비 청구 시 어떤 환율을 적용해야 하나요?
The hotel charged me twice for the same night.|호텔이 같은 날 숙박비를 두 번 결제했습니다.
Can I submit the digital receipt instead?|전자 영수증으로 제출해도 되나요?
I've split the shared cost between the two teams.|공동 비용을 두 팀에 나눠 배분했습니다.
Is mileage reimbursed for this trip?|이번 출장의 자가용 주행 비용도 정산되나요?
We need the invoice in the company's name.|회사 명의로 된 청구서가 필요합니다.
This expense falls outside the standard allowance.|이 지출은 기본 허용 한도를 벗어납니다.
When is the cutoff for this month's claims?|이번 달 경비 청구 마감은 언제인가요?
Please attach the approval email to your claim.|청구서에 승인 메일을 첨부해 주세요.
I've removed the personal items from the total.|합계에서 개인 용도로 쓴 항목을 뺐습니다.
Will the refund come through payroll?|환급금은 급여와 함께 지급되나요?
The missing receipt is holding up reimbursement.|영수증 누락 때문에 환급이 지연되고 있습니다.
Where should I record the unused advance?|사용하지 않은 선급금은 어디에 기록하나요?
The amount received matches the claim I submitted.|지급받은 금액이 제가 청구한 금액과 일치합니다.`,
  ),
  situation(
    '업무 운영',
    '현장 절차 표준화하기',
    '같은 일을 팀이나 지점마다 다르게 처리할 때 공통 절차를 정합니다.',
    `Could you walk me through the current procedure?|현재 절차를 단계별로 설명해 주시겠어요?
Which step do new starters usually miss?|새로 온 직원들이 주로 어떤 단계를 놓치나요?
Let's document the steps in the order people do them.|실제 작업 순서대로 절차를 기록합시다.
Do both sites use the same form?|두 지점이 같은 양식을 사용하나요?
This instruction leaves room for interpretation.|이 지침은 사람마다 다르게 이해할 여지가 있습니다.
Where should staff look for the latest procedure?|직원들은 최신 절차를 어디에서 확인해야 하나요?
We need an example of a completed form.|작성이 끝난 양식 예시가 필요합니다.
Can we remove a step without losing the quality check?|품질 점검을 유지하면서 단계를 하나 줄일 수 있을까요?
Who can approve exceptions to this process?|이 절차의 예외는 누가 승인할 수 있나요?
Please add a photo of the correct setup.|올바른 설치 상태를 보여 주는 사진을 추가해 주세요.
How do we handle requests that arrive after hours?|업무 시간 이후에 들어온 요청은 어떻게 처리하나요?
The checklist should fit on a single page.|점검표는 한 페이지 안에 들어가야 합니다.
Let's try the instructions with someone new to the task.|이 업무를 처음 하는 분에게 지침대로 해 보라고 합시다.
We've removed the duplicate sign-off.|중복 승인 단계를 없앴습니다.
What should staff do when the normal route is unavailable?|평소 절차를 따를 수 없을 때 직원들은 어떻게 해야 하나요?
The process owner reviews this every quarter.|업무 절차 담당자가 분기마다 이 내용을 검토합니다.
Can we add a decision point before dispatch?|발송 전에 진행 여부를 판단하는 단계를 넣을 수 있을까요?
The old procedure is still posted in the break room.|휴게실에는 예전 절차 안내가 아직 붙어 있습니다.
Please initial each check you complete.|점검을 마친 항목마다 이름의 머리글자를 적어 주세요.
Let's retire the temporary form when the new one goes live.|새 양식이 적용되면 임시 양식은 폐기합시다.`,
  ),
  situation(
    '업무 운영',
    '서비스 중단 중 안내하기',
    '서비스에 문제가 생긴 동안 확인된 사실과 다음 안내 시점을 전달합니다.',
    `We're investigating reports of slow response times.|응답이 느리다는 신고를 조사하고 있습니다.
When did users first report the interruption?|이용자들이 처음으로 중단을 알린 시각은 언제인가요?
Which locations still have normal service?|어느 지점이 아직 정상 운영 중인가요?
Let's post a short notice on the status page.|서비스 현황 페이지에 짧게 공지합시다.
We haven't confirmed the cause yet.|원인은 아직 확인되지 않았습니다.
Is there a temporary way to process urgent orders?|긴급 주문을 임시로 처리할 방법이 있나요?
Please direct incoming questions to the support desk.|들어오는 문의는 지원 데스크로 안내해 주세요.
Our next update will be at the top of the hour.|다음 안내는 정각에 드리겠습니다.
Some users can sign in, but others are still affected.|일부는 로그인할 수 있지만 여전히 문제가 있는 이용자도 있습니다.
Can someone keep a timeline of what we're doing?|우리가 취한 조치를 시간순으로 기록해 주실 분이 있나요?
The backlog is clearing more slowly than expected.|밀린 작업이 예상보다 천천히 처리되고 있습니다.
Please avoid promising a recovery time until it's confirmed.|복구 시점이 확인되기 전에는 시간을 확약하지 말아 주세요.
Who will handle the next status update?|다음 상황 안내는 누가 맡나요?
We've restored access for the affected sites.|영향을 받았던 지점의 접속을 복구했습니다.
Can you verify that new orders are going through?|새 주문이 정상 처리되는지 확인해 주시겠어요?
The service is available again with limited capacity.|서비스가 제한된 처리 용량으로 재개됐습니다.
We'll continue monitoring through the evening.|저녁까지 계속 상황을 지켜보겠습니다.
Which customers need a direct follow-up?|별도로 후속 연락이 필요한 고객은 누구인가요?
Let's schedule a review once things have settled.|상황이 안정되면 사후 검토 일정을 잡읍시다.
We've published a summary of the interruption.|서비스 중단 경과를 정리해 게시했습니다.`,
  ),
  situation(
    '업무 운영',
    '예약과 공간 운영하기',
    '외부 손님이나 팀 행사를 받을 공간을 예약하고 세부 조건을 확인합니다.',
    `Is the large room free after lunch?|점심 이후에 큰 회의실이 비어 있나요?
How many seats do we need with tables in place?|테이블을 배치했을 때 좌석이 몇 개 필요한가요?
Could you hold the room while I confirm the headcount?|인원을 확인하는 동안 방을 임시로 잡아 주시겠어요?
The booking includes setup time.|준비 시간도 예약에 포함돼 있습니다.
Do we have access to the room before the event?|행사 전에 그 방에 들어갈 수 있나요?
Please leave a clear route to the entrance.|입구로 가는 동선을 비워 주세요.
Can the screens show different slides?|두 화면에 서로 다른 슬라이드를 띄울 수 있나요?
Where should visitors collect their badges?|방문객은 어디에서 출입증을 받나요?
The room is booked under the training team's name.|교육팀 이름으로 회의실이 예약돼 있습니다.
I'll release the extra room once numbers are final.|인원이 확정되면 추가로 잡아 둔 방을 취소하겠습니다.
Do we need a separate booking for the microphone?|마이크는 따로 예약해야 하나요?
The session before ours may run over.|앞 시간 행사가 늦게 끝날 수도 있습니다.
Who handles last-minute changes to the seating plan?|막바지 좌석 배치 변경은 누가 담당하나요?
We can switch to a smaller room if attendance drops.|참석자가 줄면 더 작은 방으로 옮길 수 있습니다.
Is there step-free access from the car park?|주차장에서 계단 없이 들어오는 길이 있나요?
Please include the room number in the visitor instructions.|방문 안내에 호실을 넣어 주세요.
Can facilities help us move the partitions?|시설팀에서 칸막이 이동을 도와줄 수 있을까요?
Is there somewhere quiet for private calls?|개인 통화를 할 수 있는 조용한 공간이 있나요?
The catering team needs a final count by noon.|식사 준비팀에 정오까지 최종 인원을 알려 줘야 합니다.
Please return the room to its usual layout afterward.|사용 후에는 원래 배치로 돌려 주세요.`,
  ),
  situation(
    '업무 운영',
    '품질 검사와 재작업하기',
    '출고 전에 발견한 결함을 분류하고 재작업과 재검사 방법을 정합니다.',
    `Which specification are we checking against?|어떤 규격을 기준으로 검사하고 있나요?
This sample is outside the agreed tolerance.|이 표본은 합의된 허용 오차를 벗어납니다.
Please set the affected batch aside.|문제가 있는 물량을 따로 분리해 주세요.
Is the mark visible under normal lighting?|일반 조명에서도 그 자국이 보이나요?
How many samples failed the first check?|첫 검사에서 몇 개의 표본이 불합격했나요?
Could the packaging be causing the scratches?|포장 때문에 흠집이 생기는 걸까요?
Let's compare this with an approved sample.|이것을 승인된 표본과 비교합시다.
Has the measuring tool been calibrated recently?|측정 도구를 최근에 교정했나요?
The fault only appears after repeated use.|여러 번 사용한 뒤에만 결함이 나타납니다.
Can we rework these units without affecting durability?|내구성에 영향 없이 이 물품을 다시 손볼 수 있나요?
Who decides whether to scrap the damaged items?|파손품을 폐기할지는 누가 결정하나요?
Please photograph the label and the defect together.|라벨과 결함이 한 장에 나오게 찍어 주세요.
What changed between the two production runs?|두 차례 생산 사이에 무엇이 달라졌나요?
We need to trace the issue back to its source.|문제의 발생 지점을 거슬러 찾아야 합니다.
The replacement parts passed inspection.|교체 부품은 검사를 통과했습니다.
Should we inspect every unit in the next batch?|다음 생산분은 전수 검사를 해야 하나요?
We've added a check before the final seal goes on.|최종 밀봉 전에 점검 단계를 추가했습니다.
Can you reproduce the fault on a second unit?|다른 제품에서도 같은 결함을 재현할 수 있나요?
Please record the reason for rejecting the batch.|해당 물량을 불합격 처리한 이유를 기록해 주세요.
The corrected units are cleared for dispatch.|수정한 물품은 출고 승인을 받았습니다.`,
  ),
  situation(
    '데이터',
    '분석 질문과 지표 정의하기',
    '분석 요청을 받았을 때 답할 질문과 계산 기준을 먼저 합의합니다.',
    `What decision will this number inform?|이 수치는 어떤 결정을 내리는 데 쓰이나요?
How are we defining an active customer?|활성 고객은 어떤 기준으로 정의하나요?
Does the total include canceled orders?|합계에 취소된 주문도 포함되나요?
Which date should determine the reporting month?|어느 날짜를 기준으로 집계 월을 정해야 하나요?
Are we counting people or transactions?|사람 수를 세는 건가요, 거래 건수를 세는 건가요?
Let's agree on the denominator first.|먼저 분모를 무엇으로 할지 정합시다.
What does a repeat purchase mean in this report?|이 보고서에서 재구매란 어떤 경우를 말하나요?
Should we use gross sales or net sales?|총매출과 순매출 중 어떤 수치를 사용할까요?
A user can belong to more than one group.|사용자 한 명이 여러 집단에 속할 수 있습니다.
Where is the official definition documented?|공식 정의는 어디에 기록돼 있나요?
Who owns this metric across departments?|부서 전체에서 이 지표를 책임지는 사람은 누구인가요?
Do trial accounts count toward the target?|체험 계정도 목표 실적에 포함되나요?
Let's distinguish an inquiry from a qualified lead.|단순 문의와 영업 가능성이 확인된 잠재 고객을 구분합시다.
We should measure the outcome at the account level.|성과는 계정 단위로 측정하는 게 좋겠습니다.
Is this figure cumulative or monthly?|이 수치는 누계인가요, 월별 수치인가요?
How do we handle customers who return after a break?|한동안 쉬었다가 돌아온 고객은 어떻게 처리하나요?
The business question calls for a rate rather than a count.|이 사업 질문에 답하려면 건수보다 비율이 필요합니다.
What threshold counts as a late response?|어느 시점부터 응답 지연으로 보나요?
Let's write the formula next to the metric name.|지표명 옆에 계산식을 적읍시다.
Has the definition changed since last year?|지난해 이후 정의가 바뀌었나요?`,
  ),
  situation(
    '데이터',
    '데이터 출처와 추출 범위 확인하기',
    '수치를 가져오기 전에 원천 시스템과 포함 범위를 파악합니다.',
    `Which system is the source for these records?|이 기록의 원천 시스템은 무엇인가요?
When was the extract last refreshed?|추출 자료는 마지막으로 언제 갱신됐나요?
Do we have permission to use these fields?|이 항목들을 사용할 권한이 있나요?
The file only covers orders placed online.|이 파일에는 온라인 주문만 포함돼 있습니다.
Can we get the underlying rows behind this total?|이 합계의 바탕이 된 개별 행을 받을 수 있을까요?
Which column links the two tables?|두 표를 연결하는 열은 어느 것인가요?
Are all timestamps in the same time zone?|모든 시각이 같은 시간대를 기준으로 하나요?
Please keep a copy of the original extract.|최초 추출 자료의 사본을 보관해 주세요.
How far back does the detailed history go?|상세 기록은 언제부터 남아 있나요?
We need daily figures to see the launch effect.|출시 효과를 보려면 일별 수치가 필요합니다.
Can the source distinguish online and in-store returns?|원천 자료에서 온라인 반품과 매장 반품을 구분할 수 있나요?
This field was added halfway through the year.|이 항목은 연도 중간에 추가됐습니다.
Who can confirm the source system's update schedule?|원천 시스템 갱신 일정을 누가 확인해 줄 수 있나요?
The export includes test accounts by default.|내보내기 기본 설정에는 테스트 계정도 포함됩니다.
Is there a cutoff time for yesterday's transactions?|어제 거래 내역이 확정되는 마감 시각이 있나요?
Let's pull only the fields we actually need.|실제로 필요한 항목만 추출합시다.
Do archived records appear in this view?|보관 처리한 기록도 이 화면에 나타나나요?
Please note the query date in the file name.|파일명에 조회 날짜를 표시해 주세요.
There's a delay between payment and posting.|결제 시점과 장부 반영 시점 사이에는 시차가 있습니다.
Can we trace this figure back to a single invoice?|이 수치의 출처를 개별 청구서까지 추적할 수 있나요?`,
  ),
  situation(
    '데이터',
    '누락과 중복 바로잡기',
    '분석 전에 비어 있는 값과 중복 기록의 의미를 확인합니다.',
    `Does a blank cell mean zero or unknown?|빈칸은 0인가요, 값이 확인되지 않았다는 뜻인가요?
These two entries share the same invoice number.|이 두 항목은 청구서 번호가 같습니다.
Could the duplicate be a legitimate second purchase?|중복으로 보이는 건이 실제 두 번째 구매일 수도 있나요?
Let's flag missing values before we fill anything in.|값을 채워 넣기 전에 누락된 곳부터 표시합시다.
The customer names follow two different formats.|고객 이름의 표기 방식이 두 가지입니다.
Can you check the original record for this row?|이 행에 해당하는 원본 기록을 확인해 주시겠어요?
A space at the end is breaking the match.|끝에 붙은 공백 때문에 값이 일치하지 않습니다.
Which record should we keep when entries conflict?|항목이 충돌할 때는 어느 기록을 유지해야 하나요?
The date was imported as plain text.|날짜가 일반 텍스트로 불러와졌습니다.
Some product codes have lost their leading zeros.|일부 제품 코드에서 앞자리 0이 사라졌습니다.
Let's compare row counts before and after the merge.|병합 전후의 행 수를 비교합시다.
Is the missing data concentrated in one region?|누락된 데이터가 한 지역에 집중돼 있나요?
We can separate obvious errors from unusual but valid values.|명백한 오류와 드물지만 유효한 값을 구분할 수 있습니다.
I corrected the label and kept the original value.|라벨을 수정하고 원래 값은 보관했습니다.
Why do a few orders have negative quantities?|일부 주문의 수량이 음수인 이유는 무엇인가요?
Please log any manual corrections you make.|직접 수정한 내용은 모두 기록해 주세요.
Do we have an agreed rule for rounding?|반올림에 합의된 기준이 있나요?
The same branch appears under two spellings.|같은 지점이 두 가지 철자로 표시돼 있습니다.
We excluded rows that lacked a valid order ID.|유효한 주문 번호가 없는 행은 제외했습니다.
How much of the file could we actually validate?|파일 중 실제로 검증할 수 있었던 부분은 어느 정도인가요?`,
  ),
  situation(
    '데이터',
    '추세와 계절성 설명하기',
    '시점별 수치 차이가 장기 추세인지 일시적 변동인지 설명합니다.',
    `Sales tend to dip just after the holidays.|연휴 직후에는 매출이 내려가는 경향이 있습니다.
How does this compare with the same week last year?|지난해 같은 주와 비교하면 어떤가요?
The rise began before the campaign launched.|증가세는 캠페인을 시작하기 전에 나타났습니다.
Can we plot a longer period for context?|맥락을 보도록 더 긴 기간을 그래프로 나타낼까요?
A single strong month doesn't establish a trend.|한 달 실적이 좋았다는 것만으로는 추세라고 보기 어렵습니다.
Growth slowed even though sales were still rising.|매출은 계속 늘었지만 증가 속도는 둔화됐습니다.
When did the two regions start to diverge?|두 지역의 흐름이 언제부터 달라졌나요?
The pattern repeats at the end of each quarter.|분기 말마다 같은 양상이 나타납니다.
Let's compare complete weeks to avoid a partial-day effect.|일부 날짜만 반영되는 영향을 피하려면 온전한 주끼리 비교합시다.
A moving average makes the underlying pattern easier to see.|이동 평균을 보면 기본 흐름을 더 쉽게 파악할 수 있습니다.
Are we seeing a seasonal effect or a lasting shift?|계절적 영향인가요, 지속적인 변화인가요?
Orders peaked a week before revenue did.|주문량은 매출보다 한 주 먼저 정점에 도달했습니다.
The line flattened once the promotion ended.|판촉이 끝나자 그래프가 평평해졌습니다.
Was there a price change around that time?|그 무렵 가격 변동이 있었나요?
The upward trend is clearer in the weekly figures.|주간 수치에서 상승 추세가 더 뚜렷합니다.
Could a shorter month explain part of the decline?|그 달의 일수가 적어 일부 감소가 생겼을까요?
The recent rebound hasn't erased the earlier drop.|최근의 반등으로도 앞선 감소분을 만회하지는 못했습니다.
Let's annotate the chart with the opening dates.|그래프에 개점 날짜를 표시합시다.
Weekday demand is steadier than weekend demand.|평일 수요는 주말 수요보다 변동이 적습니다.
It's too early to say whether the recovery will last.|회복세가 계속될지는 아직 판단하기 이릅니다.`,
  ),
  situation(
    '데이터',
    '집단 간 공정하게 비교하기',
    '고객군이나 지점 간 차이를 비교할 때 구성과 조건을 살핍니다.',
    `Are we comparing groups of similar size?|규모가 비슷한 집단끼리 비교하고 있나요?
Let's compare sales per open store.|영업 중인 매장 한 곳당 매출을 비교합시다.
This region has a larger share of new customers.|이 지역은 신규 고객 비중이 더 큽니다.
How does the result change after we adjust for volume?|물량 차이를 보정하면 결과가 어떻게 바뀌나요?
The average hides a wide range of outcomes.|평균만 보면 결과가 얼마나 다양한지 드러나지 않습니다.
Could we break this down by account age?|계정 개설 이후 경과 기간별로 나눠 볼 수 있을까요?
We should compare customers at the same stage.|같은 단계에 있는 고객끼리 비교해야 합니다.
Does one large client account for most of the gap?|큰 고객사 한 곳이 차이의 대부분을 차지하나요?
The smaller group has a higher rate but fewer cases.|작은 집단은 비율이 높지만 실제 건수는 적습니다.
What's different about the stores in the top group?|상위 집단에 속한 매장들은 어떤 점이 다른가요?
Let's show both the count and the percentage.|건수와 백분율을 함께 보여 줍시다.
Are these prices adjusted for currency movements?|이 가격에는 환율 변동이 보정돼 있나요?
We kept the same set of branches in both periods.|두 기간에 똑같은 지점들만 포함했습니다.
The ranking changes if we use profit instead of revenue.|매출 대신 이익을 기준으로 보면 순위가 바뀝니다.
Can we match each trial site with a similar site?|각 시험 지점과 비슷한 비교 지점을 짝지을 수 있을까요?
The mix of products differs across channels.|유통 경로마다 제품 구성이 다릅니다.
Which segment contributed most to the overall change?|전체 변화에 가장 큰 영향을 준 집단은 어디인가요?
Let's avoid ranking teams with very few responses.|응답이 너무 적은 팀은 순위를 매기지 맙시다.
The gap narrows when we compare full-time staff only.|상근 직원만 비교하면 격차가 줄어듭니다.
Is this a fair benchmark for a newly opened site?|새로 문을 연 지점에 적절한 비교 기준인가요?`,
  ),
  situation(
    '데이터',
    '실험 결과 해석하기',
    '작은 실험이나 A/B 테스트 결과를 검토하고 다음 행동을 정합니다.',
    `What was the main outcome we agreed to track?|우리가 추적하기로 한 주요 결과는 무엇이었나요?
How were people assigned to each version?|사람들을 각 버전에 어떻게 배정했나요?
Did both versions run over the same dates?|두 버전을 같은 기간에 운영했나요?
The test group saw a shorter checkout form.|시험 집단에는 더 짧은 결제 양식이 표시됐습니다.
What else changed while the test was running?|시험 기간 중에 또 무엇이 바뀌었나요?
The improvement is small relative to the uncertainty.|불확실성을 감안하면 개선 폭이 작습니다.
Do we have enough observations to draw a conclusion?|결론을 내릴 만큼 관측값이 충분한가요?
Let's check whether the groups differed at the start.|두 집단이 시작 시점부터 달랐는지 확인합시다.
Both groups improved during the promotion.|판촉 기간에 두 집단 모두 성과가 좋아졌습니다.
Which side effects did we agree to monitor?|함께 점검하기로 한 부수 효과는 무엇인가요?
More people signed up, but fewer completed onboarding.|가입자는 늘었지만 초기 설정을 마친 사람은 줄었습니다.
Could the result be driven by returning visitors?|재방문자들이 이 결과를 주도한 걸까요?
The test ended before the busy season started.|성수기가 시작되기 전에 시험이 끝났습니다.
Would the gain justify the cost of the change?|개선 효과가 변경 비용을 감수할 만한가요?
Let's rerun the test with a clearer success measure.|더 명확한 성공 지표를 정해 시험을 다시 진행합시다.
Was the outcome defined before we looked at the results?|결과를 보기 전에 평가할 지표를 정했나요?
We haven't tested this with first-time buyers yet.|첫 구매자를 대상으로는 아직 시험하지 않았습니다.
Can we check how long the improvement lasts?|개선 효과가 얼마나 오래가는지 확인할 수 있나요?
The evidence supports a wider trial.|현재 근거를 보면 시험 범위를 넓혀 볼 만합니다.
I'd hold off on making this the default for everyone.|모두에게 기본 설정으로 적용하는 건 잠시 미루겠습니다.`,
  ),
  situation(
    '데이터',
    '차트와 대시보드 고치기',
    '독자가 핵심 수치를 정확히 읽을 수 있도록 표시 방식을 점검합니다.',
    `What question should this chart answer at a glance?|이 그래프를 보고 어떤 질문에 바로 답할 수 있어야 하나요?
The vertical axis starts above zero.|세로축이 0보다 높은 값에서 시작합니다.
Could we label the lines directly?|선 옆에 항목 이름을 바로 표시할 수 있을까요?
Is the scale in units or thousands of units?|축의 단위가 개수인가요, 천 개 단위인가요?
Two similar colors are hard to tell apart here.|여기서는 비슷한 두 색을 구분하기 어렵습니다.
Let's put the reporting period in the title.|제목에 집계 기간을 넣읍시다.
The legend covers the most important point.|범례가 가장 중요한 지점을 가리고 있습니다.
Can users see when the dashboard last refreshed?|사용자가 대시보드의 마지막 갱신 시각을 볼 수 있나요?
I'd use bars to compare these categories.|이 범주들을 비교할 때는 막대그래프를 쓰겠습니다.
The labels get cut off on a small screen.|작은 화면에서는 라벨이 잘립니다.
Could we sort the results by volume?|결과를 물량순으로 정렬할 수 있을까요?
The dashed line shows our target.|점선은 목표치를 나타냅니다.
Please distinguish actual figures from the forecast.|실제 수치와 전망치를 구분해서 표시해 주세요.
What does the gray area represent?|회색 영역은 무엇을 나타내나요?
Let's add a note explaining the break in the series.|연속된 수치가 끊긴 이유를 주석으로 설명합시다.
A table would make exact values easier to look up.|정확한 값을 찾기에는 표가 더 편하겠습니다.
Can we show the numerator in the tooltip?|도움말 풍선에 분자 값도 표시할 수 있을까요?
The filter applies to the top chart only.|이 필터는 위쪽 그래프에만 적용됩니다.
Let's make the default view reflect the latest full month.|기본 화면에는 자료가 모두 집계된 가장 최근 달이 나오게 합시다.
Please test the chart in grayscale before publishing.|게시하기 전에 흑백으로도 그래프를 확인해 주세요.`,
  ),
  situation(
    '데이터',
    '설문 응답 해석하기',
    '설문 응답자의 구성과 질문 방식이 해석에 미치는 영향을 논의합니다.',
    `Who received the survey invitation?|누가 설문 초대를 받았나요?
How many people finished the whole survey?|설문을 끝까지 작성한 사람은 몇 명인가요?
This question seems to ask two things at once.|이 문항은 두 가지를 한꺼번에 묻는 것 같습니다.
Did respondents have the option to skip a question?|응답자가 문항을 건너뛸 수 있었나요?
Let's include the number of responses with each score.|점수마다 응답 수도 함께 표시합시다.
The written comments explain some of the low ratings.|서술형 의견을 보면 낮은 점수를 준 이유를 일부 알 수 있습니다.
Could people submit more than one response?|같은 사람이 여러 번 응답할 수 있었나요?
Some teams received the reminder later than others.|일부 팀에는 독려 안내가 더 늦게 전달됐습니다.
Is the question worded the same way as last time?|지난번과 같은 문구로 질문했나요?
Most feedback came from frequent users.|의견은 대부분 자주 이용하는 사람들이 남겼습니다.
Let's group similar comments without losing their meaning.|의미를 살리면서 비슷한 의견끼리 묶읍시다.
What does a score of three mean on this scale?|이 척도에서 3점은 무엇을 의미하나요?
We shouldn't assume nonrespondents agreed.|응답하지 않은 사람들이 동의했다고 단정하면 안 됩니다.
Did the survey reach people who stopped using the service?|서비스를 그만 쓴 사람들에게도 설문이 전달됐나요?
I'd remove identifying details from the comments we quote.|인용하는 의견에서는 신원을 드러낼 수 있는 정보를 빼겠습니다.
Can we ask a follow-up question about the wait time?|대기 시간에 관해 추가 질문을 할 수 있을까요?
The response rate varied widely across offices.|사무소별로 응답률 차이가 컸습니다.
How did we handle answers marked not applicable?|해당 없음으로 표시한 답변은 어떻게 처리했나요?
A few strong opinions dominate the discussion.|소수의 강한 의견이 논의를 좌우하고 있습니다.
Let's report the most common concern in respondents' own words.|가장 많이 나온 우려는 응답자들이 실제로 쓴 말로 전합시다.`,
  ),
  situation(
    '데이터',
    '전망과 불확실성 이야기하기',
    '수요나 비용을 예측할 때 가정, 범위와 조정 시점을 명시합니다.',
    `What's the forecast based on?|전망의 근거는 무엇인가요?
Which assumption matters most to this estimate?|어떤 가정이 이 추정치에 가장 큰 영향을 주나요?
I'd present a range alongside the central estimate.|대표 추정치와 함께 예상 범위도 제시하겠습니다.
How sensitive is demand to a price increase?|가격이 오르면 수요는 얼마나 민감하게 반응하나요?
The forecast assumes current staffing levels.|현재 인력 수준이 유지된다고 가정한 전망입니다.
What would the low-demand scenario mean for inventory?|수요가 낮은 시나리오에서는 재고가 어떻게 되나요?
Do we have a reliable estimate for next quarter?|다음 분기에 대해 믿을 만한 추정치가 있나요?
The further out we look, the wider the range gets.|더 먼 미래를 내다볼수록 예상 범위가 넓어집니다.
Can we back-test the method against last year's figures?|지난해 수치로 이 방법의 예측 성능을 확인할 수 있을까요?
Our previous forecast underestimated the holiday rush.|지난 전망에서는 연휴 수요 급증을 과소평가했습니다.
Let's update the model when the new prices take effect.|새 가격이 적용되면 모형을 갱신합시다.
The base case assumes no change in opening hours.|기본 시나리오는 영업시간에 변동이 없다고 가정합니다.
How much headroom does the budget leave?|예산에 어느 정도 여유가 남나요?
What could push the outcome above the upper estimate?|어떤 요인으로 결과가 예상 상한을 넘어설 수 있을까요?
These are planning assumptions, so we'll revisit them monthly.|계획을 세우기 위한 가정이므로 매달 다시 살펴보겠습니다.
We have little history for a product this new.|출시된 지 얼마 안 된 제품이라 참고할 실적이 거의 없습니다.
Could supply constraints limit the upside?|공급 제약 때문에 좋은 시나리오에서도 성과가 제한될 수 있을까요?
The estimate changes sharply if renewals slip.|갱신이 지연되면 추정치가 크게 달라집니다.
Let's compare the forecast with actuals each month.|매달 전망치와 실제 실적을 대조합시다.
What evidence would make us revise the forecast?|어떤 근거가 나오면 전망을 수정해야 할까요?`,
  ),
  situation(
    '데이터',
    '집계 결과 대조하기',
    '두 보고서의 수치가 일치하지 않을 때 차이가 발생한 단계를 찾습니다.',
    `The dashboard and the ledger show different totals.|대시보드와 장부의 합계가 서로 다릅니다.
Are both reports using the same cutoff date?|두 보고서가 같은 마감일을 사용하나요?
Let's reconcile one branch before checking the whole company.|회사 전체를 보기 전에 지점 하나의 수치부터 맞춰 봅시다.
Which transactions appear in only one file?|한쪽 파일에만 나오는 거래는 무엇인가요?
A late adjustment explains part of the difference.|뒤늦게 반영한 조정분으로 차이의 일부가 설명됩니다.
Did the total change after you applied the filter?|필터를 적용한 뒤 합계가 바뀌었나요?
Can we reproduce the figure using the published formula?|공개된 공식으로 같은 수치를 재현할 수 있을까요?
One report uses order date and the other uses payment date.|한 보고서는 주문일을, 다른 보고서는 결제일을 기준으로 합니다.
The individual lines add up to the stated total.|개별 항목의 합이 표시된 합계와 일치합니다.
Let's check for a mismatch in tax treatment.|세금 처리 방식이 서로 다른지 확인합시다.
Are refunds recorded in the month of purchase or the month the refund is issued?|환불액은 구매한 달과 환급한 달 중 어디에 반영되나요?
I traced the difference to a manual entry.|차이를 추적해 보니 수기 입력 건이 원인이었습니다.
What changed in the calculation since the last refresh?|지난 갱신 후 계산 방식에서 무엇이 바뀌었나요?
The regional totals already include the central office.|지역 합계에 본사 수치가 이미 포함돼 있습니다.
Please show the unrounded figures for comparison.|비교할 수 있게 반올림 전 수치를 보여 주세요.
Could an order have been counted under two branches?|같은 주문이 두 지점에 모두 반영됐을 가능성이 있나요?
The gap disappears when both reports use local time.|두 보고서 모두 현지 시각을 적용하면 차이가 사라집니다.
Let's record which figure has been signed off.|어느 수치가 최종 승인을 받았는지 기록합시다.
I'll send a corrected table with the affected rows highlighted.|해당 행을 표시한 수정표를 보내겠습니다.
We can now explain the full difference between the reports.|이제 두 보고서 간 차이가 생긴 이유를 전부 설명할 수 있습니다.`,
  ),
  situation(
    '이메일·문서',
    '요청 메일 목적 밝히기',
    '받는 사람이 첫 문단에서 필요한 행동과 답변 기한을 알게 씁니다.',
    `I'm writing to ask for your approval on the revised estimate.|수정 견적 승인을 요청드리려고 메일을 보냅니다.
Could you send me the latest floor plan?|최신 평면도를 보내 주시겠어요?
I'd appreciate your input on the two options below.|아래 두 가지 방안에 의견을 주시면 감사하겠습니다.
Would you be able to confirm the headcount by Thursday?|목요일까지 인원을 확정해 주실 수 있을까요?
I'm reaching out on behalf of the operations team.|운영팀을 대표해 연락드립니다.
Could you point me to the right person for this request?|이 요청을 담당하는 분을 알려 주시겠어요?
I'm hoping to clarify one point before we place the order.|주문하기 전에 한 가지 확인하고 싶습니다.
Please reply with your preferred delivery window.|원하시는 배송 시간대를 회신해 주세요.
A quick yes or no is all I need at this stage.|지금 단계에서는 가능 여부만 간단히 알려 주시면 됩니다.
Could you share the version you presented yesterday?|어제 발표하셨던 버전을 공유해 주시겠어요?
If you're able to help, I'll send the full brief.|도와주실 수 있다면 상세 설명을 보내겠습니다.
I'd welcome a second opinion on the wording.|문구에 대해 다른 분의 의견도 듣고 싶습니다.
Would you mind checking the dates in the first section?|첫 번째 부분의 날짜를 확인해 주시겠어요?
Please pick a time that works for your team.|귀 팀에 편한 시간을 골라 주세요.
Could you let me know whether this fits your budget?|이 금액이 예산에 맞는지 알려 주시겠어요?
We need your go-ahead before we book the venue.|장소를 예약하려면 먼저 승인해 주셔야 합니다.
I'm looking for a copy I can share with our trainer.|교육 담당자와 공유할 수 있는 사본을 찾고 있습니다.
There's no need for a full proposal at this point.|지금은 정식 제안서까지 주실 필요는 없습니다.
If possible, please send your comments in the document.|가능하면 문서에 직접 의견을 남겨 주세요.
Could you confirm who should receive the finished report?|완성한 보고서를 누구에게 보내야 할지 확인해 주시겠어요?`,
  ),
  situation(
    '이메일·문서',
    '부담 없이 답장 독촉하기',
    '회신이 늦어지는 상황에서 상대를 몰아붙이지 않고 다음 행동을 묻습니다.',
    `I wanted to follow up on the estimate I sent last week.|지난주 보내드린 견적 건이 어떻게 됐는지 확인하고 싶습니다.
Have you had a chance to look over the draft?|초안을 살펴볼 시간은 있으셨나요?
I'm checking in because our booking expires tomorrow.|예약 기한이 내일 끝나서 진행 상황을 문의드립니다.
Is there anything you need from me to move this forward?|이 건을 진행하는 데 제가 드려야 할 것이 있을까요?
Could you give me a rough idea of when you'll know?|언제쯤 확인될지 대략 알려 주시겠어요?
I'll check back once you've spoken with your team.|팀과 상의하신 뒤에 다시 연락드리겠습니다.
If someone else is handling this now, could you put us in touch?|담당자가 바뀌었다면 연결해 주시겠어요?
Please let me know if you need more time to review it.|검토 시간이 더 필요하시면 알려 주세요.
I'm bringing this back to the top of your inbox before the deadline.|마감 전에 확인하실 수 있도록 이 메일을 다시 보냅니다.
Is the original request still relevant?|처음 요청드린 내용이 아직 유효한가요?
Would a short call be easier than another email?|메일을 더 주고받기보다 짧게 통화하는 게 편하실까요?
Just a reminder that comments close at noon.|의견 접수가 정오에 마감되어 다시 안내드립니다.
Thanks for the update. I'll wait for your confirmation.|진행 상황을 알려 주셔서 감사합니다. 확인 회신을 기다리겠습니다.
Could you acknowledge receipt while the review is underway?|검토 중이라도 받으셨다는 말씀만 먼저 주실 수 있을까요?
If the timing has changed, we can adjust our plan.|일정이 바뀌었다면 저희 계획도 조정할 수 있습니다.
Please keep me posted on the approval status.|승인 진행 상황을 계속 알려 주세요.
I may have missed your reply while I was away.|제가 자리를 비운 사이 답장을 놓쳤을 수도 있습니다.
Do you have an update I can pass on to our supplier?|공급업체에 전달할 만한 진행 소식이 있을까요?
I'll get back to you as soon as I hear from the warehouse.|창고에서 답이 오는 대로 다시 연락드리겠습니다.
Should I leave this open or close the request?|이 건을 계속 열어 둘까요, 아니면 마감할까요?`,
  ),
  situation(
    '이메일·문서',
    '첨부 파일과 공유 링크 안내하기',
    '받는 사람이 올바른 자료를 열고 필요한 부분을 찾도록 안내합니다.',
    `I've attached the itemized quote for your reference.|참고하실 수 있게 항목별 견적서를 첨부했습니다.
You'll find the delivery schedule on the second tab.|배송 일정은 두 번째 탭에 있습니다.
Please use the shared link so we're all editing the same copy.|모두 같은 사본을 편집하도록 공유 링크를 이용해 주세요.
The attachment is a sample, so the figures are illustrative.|첨부 파일은 예시이므로 수치는 설명용입니다.
Could you confirm that the link opens on your side?|보내드린 링크가 열리는지 확인해 주시겠어요?
I've included a printable version for the site team.|현장팀을 위한 인쇄용 버전도 넣었습니다.
The cells in yellow are the ones we need you to complete.|노란색 셀이 작성해 주셔야 할 부분입니다.
Please download the file before the link expires.|링크가 만료되기 전에 파일을 내려받아 주세요.
There's a brief guide at the front of the workbook.|통합 문서 앞부분에 짧은 사용 안내가 있습니다.
I left the source file in the same folder as the summary.|요약본이 있는 폴더에 원본 파일도 두었습니다.
Would a smaller file be easier for you to open?|용량이 더 작은 파일을 보내면 열기 편하실까요?
The link gives you permission to comment.|보내드린 링크로 의견을 남기실 수 있습니다.
Please avoid forwarding the draft outside the review group.|검토 그룹 외부에는 초안을 전달하지 말아 주세요.
I've attached both the editable file and the signed copy.|편집 가능한 파일과 서명된 사본을 모두 첨부했습니다.
The map on the last page shows where to unload.|마지막 페이지의 지도에 하역 장소가 표시돼 있습니다.
If the attachment didn't come through, I can resend it.|첨부 파일이 도착하지 않았다면 다시 보내드리겠습니다.
I've removed the hidden sheets from the copy for external use.|외부용 사본에서는 숨겨진 시트를 삭제했습니다.
Can you grant viewing access to our regional office?|지역 사무소에도 열람 권한을 주시겠어요?
The folder is organized by delivery month.|폴더는 납품 월별로 정리돼 있습니다.
Please replace your local copy with the one attached here.|기기에 저장된 사본을 여기 첨부한 파일로 교체해 주세요.`,
  ),
  situation(
    '이메일·문서',
    '변경 사항을 미리 알리기',
    '다른 사람의 업무에 영향을 주는 변경 내용을 이메일이나 메신저로 미리 전합니다.',
    `I wanted to give you a heads-up about the supplier's switch to a new courier next week.|공급업체가 다음 주에 배송업체를 바꿀 예정이라 미리 알려드립니다.
The new hours take effect on the first Monday of next month.|새 운영 시간은 다음 달 첫 월요일부터 적용됩니다.
Please use the side entrance while the lobby is being repaired.|로비를 수리하는 동안 옆 출입구를 이용해 주세요.
I'm looping in our coordinator so she has the updated dates.|담당 코디네이터도 새 일정을 알 수 있게 수신자에 추가합니다.
No action is needed from your team today.|귀 팀에서 오늘 따로 하실 일은 없습니다.
Could you pass this update on to the evening shift?|이 변경 사항을 저녁 근무조에 전달해 주시겠어요?
I'll send a reminder on the day the change takes effect.|변경 사항이 적용되는 날 다시 안내드리겠습니다.
The contact number stays the same after the move.|이전 후에도 연락처는 그대로입니다.
We're moving the training online because of the travel disruption.|교통 차질로 교육을 온라인으로 전환합니다.
If you've already booked travel, please contact me directly.|이미 교통편을 예약하셨다면 제게 직접 연락해 주세요.
Please keep me in the loop if the delivery address changes.|배송지가 바뀌면 저에게도 상황을 공유해 주세요.
Orders placed before Friday will follow the old process.|금요일 전에 접수된 주문에는 기존 절차가 적용됩니다.
We've updated the calendar invitation to reflect the new room.|변경된 회의실을 반영해 일정 초대장을 수정했습니다.
The revised fee applies to new bookings only.|변경된 요금은 신규 예약에만 적용됩니다.
Please remove the outdated notice from your front desk.|안내 데스크에 있는 기존 공지를 내려 주세요.
You'll see the new contact details on future invoices.|앞으로 발행되는 청구서에는 새 연락처가 표시됩니다.
For now, please continue using your current login.|당분간은 지금 쓰는 로그인 정보를 계속 사용해 주세요.
Can you flag any local issues before we send the announcement?|공지 전에 지점별로 문제가 될 만한 점을 알려 주시겠어요?
I'll post any further changes in this thread.|추가 변경 사항은 이 대화에 올리겠습니다.
Thank you for adjusting your arrangements at short notice.|갑작스러운 안내에도 일정을 조정해 주셔서 감사합니다.`,
  ),
  situation(
    '이메일·문서',
    '정정과 잘못 전달된 메일 처리하기',
    '잘못된 자료나 수신자를 발견하면 정확한 수정 사항과 대응 방법을 알립니다.',
    `I sent the wrong attachment in my previous email.|앞선 메일에 잘못된 파일을 첨부했습니다.
Please disregard the delivery date in the first message.|첫 메시지에 적힌 배송일은 무시해 주세요.
The figure should read fifteen thousand, not fifty thousand.|해당 수치는 5만이 아니라 1만 5천이 맞습니다.
I mixed up the branch names in the summary.|요약문에서 지점 이름을 바꿔 적었습니다.
Here's the corrected invoice with the revised total.|총액을 바로잡은 청구서를 보내드립니다.
Does this correction affect the order you've already placed?|이 정정 때문에 이미 넣으신 주문에 영향이 있나요?
Thanks for catching the error before we printed the labels.|라벨을 인쇄하기 전에 오류를 찾아 주셔서 감사합니다.
I've corrected the typo in the shared document.|공유 문서에서 오타를 수정했습니다.
Please use the date in the calendar invite as the official start date.|일정 초대장에 적힌 날짜를 공식 시작일로 봐 주세요.
My earlier note gave the wrong impression about availability.|앞선 안내가 이용 가능 여부에 관해 오해를 불러일으켰습니다.
I believe this message was intended for another branch.|이 메시지는 다른 지점으로 보내시려던 것 같습니다.
Would you remove my address from future replies on this topic?|이 주제에 관한 다음 회신부터 제 주소를 빼 주시겠어요?
I've copied the correct contact so you can follow up directly.|직접 후속 연락하실 수 있게 정확한 담당자를 참조에 넣었습니다.
If you forwarded the first version, please share this correction too.|첫 버전을 전달하셨다면 이 정정 내용도 공유해 주세요.
The price was correct, but the currency label was wrong.|가격은 맞았지만 통화 단위 표기가 잘못됐습니다.
I can confirm that the correction doesn't change your booking.|이번 정정으로 예약 내용이 바뀌지 않는다는 점을 확인해 드립니다.
We've replaced the incorrect file at the same link.|같은 링크에 있던 잘못된 파일을 교체했습니다.
Please let me know whether the old version has already gone to print.|기존 버전이 이미 인쇄에 들어갔는지 알려 주세요.
I should have specified that the figures were provisional.|해당 수치가 잠정치임을 분명히 밝혔어야 했습니다.
Thanks for bearing with us while we put this right.|바로잡는 동안 기다려 주셔서 감사합니다.`,
  ),
  situation(
    '이메일·문서',
    '참조와 인계 메일 쓰기',
    '대화에 새 담당자를 연결하면서 배경과 다음 연락 경로를 설명합니다.',
    `I'd like to introduce Maya, who will coordinate the delivery.|배송을 조율할 마야를 소개합니다.
I'm copying our accounts team so they can check the payment.|결제를 확인할 수 있게 회계팀을 참조에 넣습니다.
For context, this request came out of last week's site visit.|배경을 말씀드리면 이 요청은 지난주 현장 방문에서 나왔습니다.
I've pasted the agreed next steps below for an easier handover.|인계가 쉽도록 합의한 다음 단계를 아래에 붙였습니다.
Could you two arrange a time to go over the details?|두 분이 세부 사항을 논의할 시간을 잡아 주시겠어요?
I'll leave the scheduling in your hands from here.|이제 일정 조율은 두 분께 맡기겠습니다.
Please direct any technical questions to the engineer copied here.|기술 관련 질문은 참조에 포함된 엔지니어에게 보내 주세요.
I've given our new contact a short summary of the request.|새 담당자에게 요청 내용을 간략히 설명해 두었습니다.
May I share your contact details with the site manager?|현장 관리자에게 연락처를 알려드려도 될까요?
You'll still hear from me about the commercial terms.|거래 조건에 관해서는 제가 계속 연락드리겠습니다.
I'm adding the warehouse lead for visibility.|창고 책임자도 상황을 알 수 있게 수신자에 추가합니다.
Could you start a separate thread for the budget discussion?|예산 논의는 별도의 메일로 시작해 주시겠어요?
I'll send a separate introduction to our local partner.|현지 협력사에는 별도로 소개 메일을 보내겠습니다.
Please keep the original order number in the subject line.|제목에 원래 주문 번호를 그대로 넣어 주세요.
I've included only the parts of the thread relevant to delivery.|메일 대화 중 배송과 관련된 부분만 포함했습니다.
Who's the best point of contact while you're on leave?|휴가 중에는 누구에게 연락하는 게 가장 좋을까요?
You can take me off the thread once the paperwork is signed.|서류 서명이 끝나면 수신자에서 저를 빼 주셔도 됩니다.
The attached note explains what we've already promised the customer.|첨부한 메모에 고객에게 이미 약속한 사항이 담겨 있습니다.
Please let our partner know when the new contact takes over.|새 담당자가 업무를 맡으면 협력사에 알려 주세요.
I'll stay available this week if any background is missing.|배경 설명이 더 필요하면 이번 주에는 제게 연락하실 수 있습니다.`,
  ),
  situation(
    '이메일·문서',
    '문서 초안에 의견 남기기',
    '상대가 수정 방향을 이해하도록 문장이나 구조에 구체적인 피드백을 줍니다.',
    `Could the opening paragraph state the decision we need?|첫 문단에 어떤 결정이 필요한지 밝혀 주시겠어요?
This sentence could be read in two different ways.|이 문장은 두 가지 뜻으로 읽힐 수 있습니다.
I suggest moving the deadline closer to the request.|마감일은 요청 사항 가까이로 옮기면 좋겠습니다.
Which example best reflects the reader's situation?|어떤 예시가 독자의 상황을 가장 잘 보여 주나요?
I've left a question beside the paragraph about fees.|수수료를 다룬 문단 옆에 질문을 남겼습니다.
Can we spell out the abbreviation on first use?|약어가 처음 나올 때 전체 명칭을 적을 수 있을까요?
The heading promises more detail than this section provides.|제목에 비해 이 절의 내용은 덜 구체적입니다.
A short example would make this instruction easier to follow.|짧은 예시를 넣으면 이 지침을 더 쉽게 따를 수 있겠습니다.
Please keep the original wording until legal has reviewed it.|법무팀 검토가 끝날 때까지 원래 문구를 유지해 주세요.
Does this paragraph repeat the point made above?|이 문단이 앞서 설명한 내용을 반복하나요?
I like the structure, but the recommendation could come earlier.|구성은 좋고, 권고 사항을 조금 더 앞에 두면 좋겠습니다.
Can we replace this internal term with plain language?|이 사내 용어를 누구나 이해할 말로 바꿀 수 있을까요?
I've suggested an edit in the margin.|여백에 수정 의견을 남겼습니다.
Please explain what the reader should do after this step.|이 단계 뒤에 독자가 무엇을 해야 하는지 설명해 주세요.
The footnote needs a source and a date.|각주에 출처와 날짜가 필요합니다.
Would a table make the options easier to compare?|표로 만들면 방안들을 더 쉽게 비교할 수 있을까요?
This example describes the exception before the usual case.|이 예시는 일반적인 경우보다 예외를 먼저 설명하고 있습니다.
Could we cut the background to one paragraph?|배경 설명을 한 문단으로 줄일 수 있을까요?
I marked the factual corrections separately from style suggestions.|사실관계 수정과 문체에 관한 제안을 구분해 표시했습니다.
I'll resolve the comment once the new wording is in place.|새 문구가 반영되면 해당 의견을 처리 완료로 표시하겠습니다.`,
  ),
  situation(
    '이메일·문서',
    '요약 보고와 결정 메모 쓰기',
    '긴 자료의 요점과 판단 근거를 바쁜 독자가 읽을 수 있도록 정리합니다.',
    `The main takeaway is that demand has shifted to weekdays.|핵심은 수요가 평일로 옮겨 갔다는 점입니다.
Here's a brief summary for anyone who couldn't join.|참석하지 못한 분들을 위해 간단히 정리했습니다.
The full analysis is attached for readers who want more detail.|자세히 보실 분들을 위해 전체 분석을 첨부했습니다.
What does the reader need to know before making a decision?|독자가 결정 전에 무엇을 알아야 하나요?
We've narrowed the options down to two.|선택지를 두 가지로 좁혔습니다.
My recommendation is to extend the trial for one more cycle.|시험 운영을 한 주기 더 연장하는 방안을 권합니다.
The main trade-off is between a faster launch and a longer trial.|출시를 앞당길지 시험 기간을 늘릴지가 핵심 절충점입니다.
I've included the strongest objection to the proposal.|제안에 대한 가장 강한 반대 의견도 포함했습니다.
The costs in this note are estimates pending vendor quotes.|이 메모의 비용은 업체 견적을 받기 전의 추정치입니다.
Let's anchor the recommendation in the results we observed.|관찰한 결과를 바탕으로 권고 사항을 제시합시다.
The first page covers the decision and its implications.|첫 페이지에 결정 사항과 그 영향을 담았습니다.
Please distinguish a confirmed fact from an open question.|확인된 사실과 아직 답이 없는 질문을 구분해 주세요.
Can we summarize why the other option was ruled out?|다른 방안을 제외한 이유를 요약할 수 있을까요?
The action list names an owner for each item.|조치 목록에는 항목별 담당자가 명시돼 있습니다.
I've kept the detailed calculations in the appendix.|상세 계산 내역은 부록에 모아 뒀습니다.
Which consequence would the reader be most concerned about?|독자가 가장 우려할 만한 결과는 무엇인가요?
The memo records the reasons for the decision at the time.|이 메모에는 당시 결정을 내린 이유가 기록돼 있습니다.
Can someone outside the project follow this summary?|프로젝트 외부 사람도 이 요약을 이해할 수 있을까요?
The final paragraph sets out when we'll review the outcome.|마지막 문단에 결과 검토 시점을 명시했습니다.
I'll circulate the summary once the figures are confirmed.|수치가 확정되면 요약본을 배포하겠습니다.`,
  ),
  situation(
    '이메일·문서',
    '버전과 승인본 관리하기',
    '여러 사람이 문서를 고칠 때 검토본과 최종본을 구분하고 수정 경로를 정합니다.',
    `Which version went to the client?|어느 버전이 고객에게 전달됐나요?
Please work from the master copy in the shared folder.|공유 폴더의 기준 파일에서 작업해 주세요.
I've turned on tracked changes for this review.|이번 검토를 위해 변경 내용 추적을 켰습니다.
Is this copy ready for approval or still open for comments?|이 사본은 승인 단계인가요, 아직 의견을 받는 중인가요?
Please add the revision date to the footer.|바닥글에 개정일을 넣어 주세요.
We've locked the signed version to prevent accidental edits.|실수로 수정하지 않도록 서명본을 잠갔습니다.
Who can merge the edits from the regional teams?|지역 팀들이 수정한 내용을 누가 합칠 수 있나요?
The file name still says draft even though it's approved.|승인이 났는데도 파일명에 아직 초안이라고 적혀 있습니다.
Can we restore the paragraph from the previous version?|이전 버전의 문단을 복원할 수 있을까요?
I've added a change log at the end of the guide.|안내서 끝에 변경 이력을 추가했습니다.
Please mark any unresolved comments before sign-off.|승인 전에 아직 해결하지 않은 의견을 표시해 주세요.
The web copy and the printed copy now match.|웹에 올린 본문과 인쇄본의 내용이 이제 일치합니다.
Who holds the final editable version?|편집 가능한 최종본은 누가 갖고 있나요?
Let's move outdated drafts into the archive folder.|오래된 초안을 보관 폴더로 옮깁시다.
This update changes the examples but keeps the policy intact.|이번 수정에서는 예시를 바꾸고 정책 내용은 유지합니다.
Please confirm that the latest edits appear on your copy.|가장 최근 수정 사항이 갖고 계신 사본에도 보이는지 확인해 주세요.
Do we need a new approval after this wording change?|이 문구 변경 이후 다시 승인을 받아야 하나요?
I've named the files by date to make the order clear.|순서를 알 수 있도록 날짜 기준으로 파일명을 지었습니다.
The translated edition is one revision behind.|번역본은 개정이 한 차례 덜 반영된 상태입니다.
Let's record when the updated guide takes effect.|개정 안내서가 언제부터 적용되는지 기록합시다.`,
  ),
  situation(
    '이메일·문서',
    '부재중 회신과 업무 마무리하기',
    '휴가나 출장 전에 상대가 예상할 응답 시점과 긴급 연락처를 안내합니다.',
    `I'll be out of the office through Wednesday.|수요일까지 자리를 비웁니다.
I may be slow to respond while I'm visiting our sites.|현장을 방문하는 동안 답변이 늦을 수 있습니다.
For urgent delivery issues, please call our dispatch desk.|긴급 배송 문제는 배차 데스크로 전화해 주세요.
I'll reply to nonurgent messages when I return.|급하지 않은 메시지에는 복귀 후 답하겠습니다.
Could you send any last requests before I sign off today?|오늘 업무를 마치기 전에 남은 요청을 보내 주시겠어요?
My colleague has the details and can help in my absence.|제가 없는 동안 동료가 세부 내용을 토대로 도와드릴 수 있습니다.
I won't be checking the shared inbox during the site visit.|현장 방문 중에는 공용 메일함을 확인하지 못합니다.
If the matter can wait, I'll pick it up on my return.|기다릴 수 있는 사안이라면 복귀해서 제가 맡겠습니다.
Please send payment queries to the address below.|결제 관련 문의는 아래 주소로 보내 주세요.
I've briefed the duty manager on your open request.|처리 중인 요청에 관해 당직 관리자에게 알려 뒀습니다.
I'll set aside time for the outstanding queries when I'm back.|돌아오면 남은 문의를 처리할 시간을 따로 잡겠습니다.
Would you prefer a quick answer today or a detailed reply tomorrow?|오늘 간단한 답변을 원하시나요, 내일 상세한 답변을 원하시나요?
There's no need to resend your message while I'm away.|제가 없는 동안 같은 메시지를 다시 보내지 않으셔도 됩니다.
Can you cover the shared inbox on Friday afternoon?|금요일 오후에 공용 메일함을 대신 확인해 주시겠어요?
I'll send you a handover note before I switch off.|업무를 마치기 전에 인계 메모를 보내겠습니다.
Messages about today's shipments should go directly to dispatch.|오늘 출고분에 대한 문의는 배차 담당에게 바로 보내 주세요.
I'll be working in a different time zone this week.|이번 주에는 다른 시간대에서 근무합니다.
Thanks for covering the approvals while I was away.|제가 없는 동안 승인을 대신 처리해 주셔서 감사합니다.
I'm back at my desk and working through the replies.|자리로 복귀해서 회신을 차례로 확인하고 있습니다.
Is there anything from my absence that needs attention first?|제가 자리를 비운 동안 생긴 일 중 먼저 챙겨야 할 것이 있나요?`,
  ),
];
