// Each line pairs one complete workplace utterance with its Korean meaning.
const groups = [];

function group(category, title, context, lines) {
  groups.push({
    category,
    title,
    context,
    phrases: lines
      .trim()
      .split('\n')
      .map(line => line.split('|')),
  });
}

group(
  '회의',
  '회의 목적 합의하기',
  '여러 팀이 모인 첫 회의에서 오늘 무엇을 정하고 나갈지 맞춘다.',
  `What would make this a useful half hour for you?|오늘 30분이 알찼다고 느끼려면 무엇을 얻어 가야 할까요?
I'd like to leave with a date we can commit to.|오늘은 확답할 수 있는 날짜를 정하고 싶습니다.
Are we here to explore options or pick one?|오늘은 선택지를 살펴보는 자리인가요, 하나를 고르는 자리인가요?
There's one question I'd like us to settle today.|오늘 꼭 결론을 냈으면 하는 질문이 하나 있습니다.
Before we dive in, who needs to use the outcome?|본격적으로 시작하기 전에, 이 결과를 실제로 쓸 사람은 누구인가요?
My understanding was that this was a working session.|저는 오늘이 함께 실무 작업을 하는 자리라고 이해했어요.
We can do the status updates in writing.|진행 상황은 서면으로 공유해도 됩니다.
Which part needs everyone in the room?|어느 부분에 참석자 모두의 의견이 필요한가요?
The brief mentions two goals. Which takes priority?|안건에 목적이 두 가지인데 어느 쪽이 우선인가요?
I have a different expectation for this meeting.|저는 이 회의에서 기대하는 바가 조금 다릅니다.
Let's agree on the question before we debate the answer.|답을 논하기 전에 질문부터 합의하죠.
I can give the background in a minute or two.|배경은 1~2분 안에 설명할 수 있습니다.
Do we have the right people here to sign this off?|오늘 참석자 중에 최종 승인할 분이 계신가요?
If we only cover one thing, let's cover the handoff.|한 가지만 다룬다면 인수인계를 다뤘으면 합니다.
Could we put the intended outcome at the top of the notes?|회의록 맨 위에 목표 결과를 적어 둘까요?
No preparation was expected for this discussion.|이번 논의는 사전 준비 없이 오셔도 되는 자리였습니다.
I circulated a draft so we'd have something concrete to discuss.|구체적인 논의 대상을 마련하려고 초안을 미리 돌렸습니다.
Has anything changed since the agenda went out?|안건을 보낸 뒤 달라진 점이 있나요?
What do you need from my team today?|오늘 저희 팀에서 무엇을 해 드리면 될까요?
Sounds like we're aiming for a shortlist by noon.|정오까지 후보 목록을 추리는 게 목표인 것 같네요.`,
);

group(
  '회의',
  '참석자의 의견 끌어내기',
  '몇 사람에게만 발언이 몰릴 때 조용한 참석자와 원격 참석자에게도 말할 기회를 준다.',
  `We haven't heard from the support team yet.|아직 지원팀 의견을 듣지 못했네요.
Would you like to come in here, Mina?|민아 님, 여기서 의견을 말씀하시겠어요?
I'll pause so anyone joining online can jump in.|온라인으로 들어오신 분들도 말씀하시도록 잠깐 멈추겠습니다.
Who sees this differently?|다른 시각으로 보시는 분 계신가요?
Feel free to put your question in the chat.|질문은 채팅창에 편하게 남겨 주세요.
What are we missing from the customer side?|고객 입장에서 우리가 놓치고 있는 점은 뭘까요?
Let's take a minute to write down our own thoughts first.|먼저 각자 생각을 적을 시간을 1분 갖죠.
I'd like to hear from someone who'll actually use this.|실제로 이걸 사용하실 분의 의견을 듣고 싶어요.
You raised a concern earlier. Is it still an issue?|아까 우려를 말씀하셨는데 여전히 문제가 되나요?
Is there anything you'd add from the night shift?|야간 근무 입장에서 보탤 내용이 있을까요?
I saw your hand go up before we changed topics.|주제를 바꾸기 전에 손 드신 걸 봤습니다.
You can pass for now and come back to it.|지금은 넘어가셔도 돼요. 나중에 다시 말씀해 주세요.
Let's hear the rest of her suggestion.|제안을 끝까지 들어보죠.
Does that match what people are seeing in the field?|현장에서 보시는 상황과도 일치하나요?
Could one of the new starters try this with fresh eyes?|최근 합류하신 분 중 한 분이 새로운 시각으로 해 보실래요?
I'll read the question aloud for people on the phone.|전화로 참여하신 분들을 위해 질문을 소리 내어 읽겠습니다.
Is anyone willing to argue the other side?|반대 입장에서 의견을 내 주실 분 계신가요?
Take a moment to think. There's no rush.|잠깐 생각해 보세요. 서두르실 필요 없어요.
Can we hear one example before the next round of comments?|다음 의견을 듣기 전에 예시 하나를 들어볼까요?
Thanks for naming something the rest of us overlooked.|다른 사람들이 놓친 부분을 짚어 주셔서 감사합니다.`,
);

group(
  '회의',
  '발언권 넘기고 되찾기',
  '논의 중에 말을 보태거나 끊긴 발언을 마무리하면서 다른 참석자의 순서를 존중한다.',
  `Could I jump in before we move past that?|그 부분을 넘어가기 전에 한마디 해도 될까요?
I'll hand over to the person who ran the pilot.|시범 운영을 담당한 분께 넘기겠습니다.
Go ahead. I can make my point after yours.|먼저 말씀하세요. 제 의견은 그다음에 말씀드릴게요.
Sorry, I spoke over you. Please finish.|죄송해요. 말씀이 겹쳤네요. 마저 말씀하세요.
I'd like to finish that thought, if I may.|괜찮으시다면 하던 말을 마무리하고 싶습니다.
Can I pick up on a point you made earlier?|아까 말씀하신 내용에 이어 의견을 보태도 될까요?
I'll keep this brief so there's time for questions.|질문 시간을 남기도록 짧게 말씀드리겠습니다.
That leads nicely into what Sam found.|그 말씀은 샘이 확인한 내용과 자연스럽게 이어지네요.
I have something to add once you've finished.|말씀을 마치시면 덧붙이고 싶은 게 있습니다.
Let me step back and give you the floor.|저는 이쯤에서 물러나고 발언권을 넘기겠습니다.
I think Priya was next in the queue.|다음 발언 순서는 프리야였던 것 같아요.
Could we speak one at a time so everyone can follow?|모두 알아들을 수 있게 한 번에 한 분씩 말씀해 주시겠어요?
I missed the end of your point when our audio overlapped.|소리가 겹쳐서 마지막 말씀을 듣지 못했어요.
That's all I wanted to flag for now.|지금 짚고 싶었던 내용은 여기까지입니다.
I can speak to the timeline if that would help.|도움이 된다면 일정 부분은 제가 말씀드릴 수 있어요.
I'll let Jordan answer that firsthand.|그건 직접 경험한 조던이 답해 주는 게 좋겠어요.
There's a question in chat that fits right here.|채팅창에 지금 내용과 딱 맞는 질문이 올라왔네요.
May I offer a quick example from yesterday?|어제 있었던 일을 짧게 예로 들어도 될까요?
I'm happy to wait until the end of this section.|이 부분이 끝날 때까지 기다려도 괜찮습니다.
Back to you for the next item.|다음 안건 진행을 다시 부탁드릴게요.`,
);

group(
  '회의',
  '모호한 발언 되묻기',
  '회의에서 범위나 기준이 모호한 말을 듣고 구체적인 의미를 확인한다.',
  `When you say ready, do you mean tested or released?|준비됐다는 게 테스트 완료인가요, 출시 완료인가요?
Could you walk me through a typical case?|보통 어떤 경우인지 하나씩 짚어 주시겠어요?
What would that look like for a first-time user?|처음 쓰는 사용자에게는 그게 어떤 모습일까요?
I may be reading too much into that. Is it a requirement?|제가 확대 해석한 걸 수도 있는데, 필수 조건인가요?
Which version of the figures are we looking at?|지금 보는 수치는 어느 버전인가요?
Are those calendar days or working days?|그 일수에 주말도 포함되나요, 근무일만 세나요?
What counts as a completed request here?|여기서 어떤 상태를 요청 완료로 보나요?
Could you unpack the last part for me?|마지막 부분을 좀 더 풀어서 설명해 주실래요?
Do you mean all accounts, including inactive ones?|비활성 계정을 포함한 전체 계정을 뜻하시나요?
Where does the handoff actually happen?|실제로 일이 넘어가는 시점은 언제인가요?
Is that a one-off exception or our usual approach?|이번에만 두는 예외인가요, 평소 방식인가요?
I'm not sure we're using the word launch the same way.|우리가 출시라는 말을 같은 뜻으로 쓰는지 잘 모르겠어요.
Can I check what you mean by a small change?|작은 변경이라는 게 어느 정도인지 여쭤봐도 될까요?
How would we tell if the issue came back?|문제가 재발하면 어떻게 알아낼 수 있을까요?
Is there a particular team you have in mind?|염두에 두신 팀이 따로 있나요?
Could you separate what happened from what you suspect?|실제로 일어난 일과 추정하시는 부분을 구분해 주실래요?
Am I right that the deadline applies to the draft?|그 마감은 초안에 적용된다고 이해하면 될까요?
Does the estimate include time for review?|예상 소요 시간에 검토 시간도 들어가나요?
Which part is still open for discussion?|아직 논의해서 바꿀 수 있는 부분은 어디인가요?
That example clears up what I was missing.|그 예시를 들으니 제가 놓친 부분이 이해되네요.`,
);

group(
  '회의',
  '안건과 회의 시간 조정하기',
  '대화가 길어질 때 안건의 우선순위와 남은 시간을 조율한다.',
  `We have ten minutes left and two items to cover.|10분 남았고 안건은 두 개가 남았습니다.
Could we move the budget item up the agenda?|예산 안건을 앞당겨 다룰 수 있을까요?
Let's give this five more minutes and then regroup.|이 문제를 5분만 더 다루고 다시 정리하죠.
I'm conscious that some people have a hard stop.|정해진 시간에 꼭 나가셔야 하는 분들이 계신 걸 알고 있어요.
Which discussion can continue without the full group?|어떤 논의는 전원이 없어도 이어갈 수 있을까요?
I'd rather give that its own meeting.|그건 따로 시간을 잡아 다루는 편이 좋겠습니다.
Shall we skip the readout since everyone has the notes?|모두 자료를 받으셨으니 읽어 주는 순서는 건너뛸까요?
Can we capture that idea and come back to it?|그 아이디어는 적어 두고 나중에 다시 볼까요?
We're getting into implementation details a little early.|구현 세부 사항으로 조금 일찍 들어가고 있네요.
What's the smallest decision we can make in the time left?|남은 시간에 내릴 수 있는 가장 작은 결정은 뭘까요?
The last item needs a decision before lunch.|마지막 안건은 점심 전에 결론을 내야 합니다.
Is anyone relying on us to cover the hiring update today?|오늘 채용 현황을 꼭 들어야 하는 분이 있나요?
I'll note that as a follow-up outside this call.|그건 통화 후 따로 다룰 일로 적어 두겠습니다.
Let's stick with the original question for another minute.|원래 질문에 1분만 더 집중해 보죠.
Could we hear the short version now and read the details later?|지금은 요약만 듣고 자세한 내용은 나중에 읽어볼까요?
We can end early if there are no other decisions.|더 결정할 일이 없다면 일찍 마쳐도 됩니다.
Would a short break help before we tackle pricing?|가격을 논의하기 전에 잠깐 쉴까요?
I'll move the remaining slides to the appendix.|남은 슬라이드는 부록으로 옮겨 두겠습니다.
I need to leave on the hour, so let me flag one risk.|정각에 나가야 해서 위험 요소 하나만 먼저 말씀드릴게요.
That's enough for today's purpose. Shall we move on?|오늘 목적에는 이 정도면 충분하네요. 넘어갈까요?`,
);

group(
  '회의',
  '온라인 회의의 진행 복구하기',
  '화면이나 소리가 끊겨 원격 참석자가 논의 일부를 놓쳤을 때 진행을 복구한다.',
  `Can everyone see the shared document as well as my slides?|슬라이드와 공유 문서가 모두 보이시나요?
Your audio cut out just after the delivery date.|납기 날짜를 말씀하신 직후에 소리가 끊겼어요.
I'll paste the link in the invite for anyone joining late.|늦게 들어오실 분을 위해 초대장에 링크를 붙여 넣겠습니다.
We're seeing your notes rather than the presentation.|발표 화면 대신 발표자 노트가 보이고 있습니다.
Could someone in the room repeat the question into the microphone?|회의실에 계신 분이 마이크에 대고 질문을 다시 말씀해 주실래요?
I can hear you now. Please pick up at the second option.|이제 잘 들립니다. 두 번째 선택지부터 이어가 주세요.
Would it help if I shared my screen instead?|제가 대신 화면을 공유하면 도움이 될까요?
You're breaking up. Could you type the number in chat?|소리가 자꾸 끊겨요. 숫자는 채팅에 적어 주실래요?
I'll stop sharing so you can show the prototype.|시제품을 보여 주실 수 있게 화면 공유를 멈추겠습니다.
The page is sideways on our end.|저희 쪽에서는 페이지가 옆으로 누워 보여요.
Did we lose anyone when we switched rooms?|회의실을 옮기면서 접속이 끊긴 분이 있나요?
Please give me a moment to turn on captions.|자막을 켤 수 있게 잠시만 기다려 주세요.
The dial-in details are at the bottom of the invite.|전화 접속 정보는 초대장 맨 아래에 있어요.
I can advance the slides when you say next.|다음이라고 말씀하시면 제가 슬라이드를 넘길게요.
Only the host can open the breakout rooms.|소그룹 회의실은 호스트만 열 수 있어요.
I can't access the board with my guest account.|게스트 계정으로는 보드에 접근할 수 없어요.
Could you zoom in on the column headings?|열 제목 부분을 확대해 주실 수 있나요?
Let's give people a moment to reconnect.|다시 접속하실 때까지 잠깐 기다리죠.
For those who just rejoined, we've agreed on the first date.|방금 다시 들어오신 분들께 말씀드리면 첫 번째 날짜는 합의했습니다.
Can we send the transcript to everyone who missed the call?|통화에 참석하지 못한 분들께 회의 녹취록을 보낼까요?`,
);

group(
  '회의',
  '아이디어 발산 진행하기',
  '팀이 너무 일찍 아이디어를 평가할 때 다양한 제안을 모아 작은 실험으로 연결한다.',
  `What would we try if we had just one afternoon?|반나절만 있다면 무엇을 시도해 볼까요?
Let's hear a few more ideas before we rank them.|순위를 매기기 전에 아이디어를 몇 개 더 들어보죠.
Is there a low-tech version of that idea?|그 아이디어를 간단한 기술만으로 구현하는 방법도 있을까요?
How could we make the first step easier?|첫 단계를 더 쉽게 만들 방법이 있을까요?
I'm building on the idea about shorter queues.|줄 서는 시간을 줄이자는 아이디어에 조금 보태고 싶습니다.
What would the opposite approach look like?|정반대 방식으로 접근하면 어떤 모습일까요?
Can we put one idea on each sticky note?|메모지 한 장에 아이디어를 하나씩 적어 볼까요?
Which ideas solve the same problem in different ways?|같은 문제를 서로 다른 방식으로 해결하는 아이디어는 어느 것들인가요?
Let's keep the unusual suggestions on the board for now.|색다른 제안들도 일단 보드에 남겨 두죠.
How does the customer get around this problem today?|고객은 지금 이 문제를 어떻게 우회하고 있나요?
Would that still work without a dedicated team?|전담팀이 없어도 그 방식이 통할까요?
Give us the rough idea. It doesn't have to be polished.|다듬지 않은 생각이어도 괜찮으니 들려주세요.
Which assumption would that experiment test?|그 실험으로 어떤 가정을 검증할 수 있을까요?
Could those two suggestions work together?|두 제안을 함께 적용할 수 있을까요?
Let's hold the cost discussion until the ideas are on the table.|아이디어가 다 나온 뒤 비용을 논의하죠.
I'd like everyone to add one idea we haven't touched on.|아직 다루지 않은 아이디어를 각자 하나씩 보태 주세요.
Is this solving the problem or just moving it elsewhere?|이 방법이 문제를 해결할까요, 다른 곳으로 옮기기만 할까요?
What have we tried before that nearly worked?|전에 시도해서 거의 성공할 뻔했던 게 뭐였죠?
We could test the underlying idea with a paper mockup.|종이 모형으로 핵심 아이디어를 시험해 볼 수 있어요.
I'll group similar suggestions without dropping the originals.|원래 제안은 남겨 둔 채 비슷한 것끼리 묶겠습니다.`,
);

group(
  '회의',
  '회의에서 의견 차이 풀기',
  '서로의 주장이 충돌할 때 근거와 공통 관심사를 확인하며 논의를 이어 간다.',
  `I hear the concern about speed. Mine is about the cleanup afterward.|속도가 걱정되신다는 건 이해해요. 저는 사후 수습이 걱정됩니다.
Could we let each side finish before we respond?|서로 말을 끝까지 들은 뒤 답하면 어떨까요?
I don't think we're disagreeing about the goal.|우리가 목표에 대해 이견이 있는 것 같지는 않아요.
Which part of that proposal feels risky to you?|그 제안의 어느 부분이 위험하다고 보시나요?
I may have misunderstood what you were recommending.|제가 제안하신 내용을 잘못 이해했을 수도 있어요.
Would it help to put both estimates on the board?|두 추정치를 보드에 함께 적어 보면 어떨까요?
I see how you got there, given the information you had.|당시 갖고 계셨던 정보라면 그런 결론에 이른 이유를 알겠습니다.
Can we focus on the process that allowed this to happen?|이 일이 생기게 한 업무 절차에 집중할 수 있을까요?
I agree with the diagnosis but would try a different fix.|진단에는 동의하지만 해결 방법은 다르게 시도해 보고 싶어요.
What's the strongest argument against your preferred option?|선호하시는 안에 대한 가장 강한 반론은 뭐라고 보시나요?
Let's avoid guessing what the other team intended.|상대 팀의 의도를 짐작해서 단정하지는 맙시다.
Could you say back what you heard me propose?|제가 무엇을 제안했다고 이해하셨는지 말씀해 주실래요?
We can acknowledge both concerns in the notes.|두 우려를 모두 회의록에 담을 수 있어요.
What would change your view on this?|어떤 점이 달라지면 생각을 바꾸실 수 있을까요?
I think the disagreement is about timing more than scope.|범위보다는 시점을 두고 의견이 갈리는 것 같아요.
Shall we take a breath before we carry on?|잠시 숨을 고르고 이어갈까요?
There's a fair point in each of those objections.|두 반론 모두 일리 있는 부분이 있습니다.
Can we find one fact we would both accept?|양측이 모두 받아들일 수 있는 사실 하나부터 확인해 볼까요?
I'm comfortable leaving that difference on record.|그 이견을 기록에 남겨도 괜찮습니다.
Thanks for sticking with a difficult conversation.|쉽지 않은 논의를 끝까지 함께해 주셔서 감사합니다.`,
);

group(
  '회의',
  '정기 회의 되돌아보기',
  '팀 회고에서 개인을 탓하지 않고 이번 주의 성과와 개선 실험을 구체화한다.',
  `What made this week easier than the last one?|지난주보다 이번 주 일이 수월했던 이유는 뭘까요?
Which surprise took up the most time?|예상 밖의 일 중 시간을 가장 많이 쓴 건 무엇인가요?
I'd like to call out the work that went unnoticed.|눈에 잘 띄지 않았던 수고를 짚고 싶습니다.
What should we keep doing even when we're busy?|바빠도 계속 유지해야 할 일은 무엇일까요?
When did we first notice the handoff was slipping?|인수인계가 늦어진다는 걸 처음 알아챈 때가 언제죠?
Could we look at the sequence of events together?|일어난 일을 순서대로 함께 살펴볼까요?
Where did the checklist save us a second round of work?|체크리스트 덕분에 일을 두 번 하지 않아도 됐던 때는 언제였나요?
I'd rather hear what made the mistake easy to make.|어떤 조건 때문에 실수가 나기 쉬웠는지를 듣고 싶습니다.
Did the change we agreed on last time make a difference?|지난번에 합의한 변경이 실제로 효과가 있었나요?
I noticed fewer interruptions during the morning shift.|오전 근무 때 일을 중간에 멈춰야 하는 경우가 줄었어요.
Which task felt harder than it should have?|필요 이상으로 어렵게 느껴진 일은 무엇인가요?
Let's choose one improvement we can actually stick with.|실제로 꾸준히 지킬 수 있는 개선책 하나를 고르죠.
What did we learn too late to act on?|대응하기에는 너무 늦게 알게 된 점이 뭘까요?
Could we get a view from someone on their first rotation?|처음 순환 근무를 해 보신 분의 의견도 들어볼까요?
I want to separate a busy week from a recurring pattern.|이번 주만 바빴던 일과 반복되는 양상을 구분하고 싶어요.
Let's try that for a week and compare notes.|일주일간 시도해 보고 각자 느낀 점을 비교하죠.
Who can tell us whether the change helped customers?|고객에게 도움이 됐는지 확인해 줄 분이 누구인가요?
We didn't follow through on last month's action. What got in the way?|지난달 정한 일을 끝내지 못했는데 무엇이 걸림돌이었나요?
It helped that someone was available to make a call.|판단을 내려 줄 사람이 바로 있었다는 게 도움이 됐어요.
I'll bring a concrete example to the next retrospective.|다음 회고에는 구체적인 사례를 가져오겠습니다.`,
);

group(
  '회의',
  '회의 마무리와 후속 확인',
  '회의가 끝나기 전 담당자와 기한을 확인하고 참석하지 못한 사람에게 결과를 전달한다.',
  `Before we wrap up, could each owner repeat their next step?|끝내기 전에 담당자마다 다음 할 일을 한 번씩 말씀해 주실래요?
Have I captured the agreement accurately?|합의한 내용을 제가 정확히 적었나요?
The date is tentative until the venue confirms.|행사장 측에서 예약을 확인해 줄 때까지 날짜는 잠정적입니다.
Who's taking the lead on the follow-up call?|후속 통화는 누가 주도하시나요?
I'll send a short recap while it's fresh in my mind.|기억이 생생할 때 짧은 요약을 보내겠습니다.
Can you confirm that deadline works on your side?|그 기한이 그쪽에서도 가능한지 확인해 주실래요?
Is there anything we deliberately left undecided?|의도적으로 결정을 미뤄 둔 게 있나요?
I'll list the open questions separately from the decisions.|미해결 질문은 결정 사항과 분리해서 적겠습니다.
Can we name a backup in case the owner is away?|담당자가 자리를 비울 때를 대비해 대체 담당자를 정할까요?
Please correct the notes if I've missed a condition.|제가 빠뜨린 조건이 있으면 회의록을 수정해 주세요.
When should we check whether this is working?|이 방식이 효과가 있는지 언제 확인하면 좋을까요?
Let's cancel next week's slot unless something changes.|변동이 없다면 다음 주에 잡힌 회의는 취소하죠.
Who else needs the outcome before they start work?|업무를 시작하기 전에 이 결과가 필요한 분이 또 있나요?
I'll share the decision in the channel everyone follows.|모두가 보는 채널에 결정 사항을 알리겠습니다.
The minutes will link to the file we actually reviewed.|회의록에는 우리가 실제 검토한 파일을 연결해 두겠습니다.
What would trigger another meeting on this topic?|어떤 상황이 생기면 이 주제로 다시 모여야 할까요?
I'll check in once the first draft is ready.|초안이 준비되면 다시 연락드리겠습니다.
Is there a final objection before we close?|마치기 전에 마지막으로 이의를 제기하실 분 있나요?
The two of us can stay on for the scheduling details.|일정 세부 사항은 저희 둘이 남아서 맞춰도 됩니다.
Thanks for making time on short notice.|갑작스러운 요청에도 시간 내 주셔서 감사합니다.`,
);

group(
  '발표',
  '발표를 청중의 질문으로 시작하기',
  '발표 첫머리에서 청중이 궁금해할 질문을 제시하고 들을 이유를 알려 준다.',
  `Think about the last time a customer had to call us twice.|고객이 저희에게 두 번이나 전화해야 했던 가장 최근 일을 떠올려 보세요.
I'll start with the question that prompted this review.|이번 검토를 시작하게 된 질문부터 말씀드리겠습니다.
By the end, you'll see where the delay actually starts.|끝까지 들으시면 지연이 실제로 어디서 시작되는지 아실 수 있습니다.
There's one finding I'd like you to keep in mind.|기억해 두셨으면 하는 결과가 하나 있습니다.
I'll give the short answer first and then show my reasoning.|먼저 짧게 답한 뒤 그 근거를 보여 드리겠습니다.
Most of you know the product, so I'll skip the tour.|대부분 제품을 아시니 제품 소개는 생략하겠습니다.
Let me introduce the team behind this work.|이 일을 진행한 팀을 소개하겠습니다.
I'll use a real order to explain how the process works.|실제 주문 사례로 절차가 어떻게 돌아가는지 설명드리겠습니다.
Here's the decision this presentation is intended to inform.|이 발표가 판단 근거를 제공하려는 결정은 바로 이것입니다.
How many of you have run into this issue yourselves?|직접 이 문제를 겪어 보신 분이 얼마나 계신가요?
I'll cover what changed, why it matters, and what we can do.|무엇이 달라졌고 왜 중요한지, 우리가 무엇을 할 수 있는지 말씀드리겠습니다.
I've set aside the last ten minutes for discussion.|마지막 10분은 논의를 위해 비워 두었습니다.
The headline is that fewer orders are getting stuck.|가장 중요한 결과는 처리가 멈추는 주문이 줄었다는 점입니다.
Before I show the numbers, let me set the scene.|수치를 보여 드리기 전에 배경부터 설명드리겠습니다.
Please interrupt me if I use a term you don't recognize.|생소한 용어가 나오면 중간에라도 말씀해 주세요.
I'll focus on the parts that affect your day-to-day work.|여러분의 일상 업무에 영향을 주는 부분에 집중하겠습니다.
This started with a single complaint at the returns desk.|이 일은 반품 창구에 접수된 불만 한 건에서 시작했습니다.
Our aim today is to make the trade-offs visible.|오늘은 각 선택을 하면서 무엇을 얻고 포기하는지 보여 드리려고 합니다.
The handout has the detailed figures for later.|나중에 보실 수 있도록 배포 자료에 상세 수치를 담았습니다.
Let me show you why an extra day made such a difference.|하루가 더 걸린 게 왜 그렇게 큰 차이를 만들었는지 보여 드리겠습니다.`,
);

group(
  '발표',
  '발표의 흐름과 전환 설명하기',
  '앞부분을 요약하고 다음 질문으로 자연스럽게 넘어가 청중이 흐름을 따라오게 한다.',
  `That covers the customer experience. Now let's look behind the scenes.|고객 경험은 여기까지입니다. 이제 내부 과정을 살펴보죠.
Keep that number in mind for the next slide.|다음 슬라이드를 보실 때 그 수치를 기억해 주세요.
Before I move on, let me connect these two points.|넘어가기 전에 두 내용이 어떻게 연결되는지 짚겠습니다.
We've seen the effect. What might be causing it?|영향을 살펴봤는데, 원인은 무엇일까요?
I'll return to the budget once we've seen the options.|선택지를 살펴본 뒤 예산으로 돌아오겠습니다.
Here's where the two timelines begin to diverge.|여기서부터 두 일정에 차이가 생깁니다.
For a closer look, let's follow a single request.|조금 더 자세히 보기 위해 요청 한 건을 따라가 보겠습니다.
That brings us back to the question we started with.|그러면 처음에 던진 질문으로 돌아오게 됩니다.
I'll skip ahead to the part that answers your question.|질문에 답이 되는 부분으로 바로 넘어가겠습니다.
The next example shows the same issue from the buyer's side.|다음 예시는 구매자 관점에서 같은 문제를 보여 줍니다.
Let me pause on this slide for a moment.|이 슬라이드에서 잠시 멈추겠습니다.
So far, we've only looked at the busiest branch.|지금까지는 가장 바쁜 지점만 살펴봤습니다.
What changes when we include smaller accounts?|소규모 거래처까지 포함하면 무엇이 달라질까요?
Those were last year's constraints. Here's what has changed.|지금까지는 지난해의 제약이었고, 이제 무엇이 달라졌는지 보겠습니다.
I'll take these steps in the order a customer sees them.|고객이 접하는 순서대로 각 단계를 설명드리겠습니다.
Hold that thought while I show you the exception.|그 말씀은 잠시 후에 이어가죠. 먼저 예외 사례를 보여드릴게요.
We've reached the part where your input matters most.|이제 여러분의 의견이 가장 필요한 부분입니다.
I'll leave the technical detail on screen while I explain the impact.|기술적 세부 내용은 화면에 띄워 두고 그 영향을 설명드릴게요.
Everything up to this point describes the current process.|지금까지 설명한 내용은 모두 현재 절차에 관한 것입니다.
With that background, the recommendation may make more sense.|그 배경을 알고 보시면 권고안이 더 잘 이해되실 겁니다.`,
);

group(
  '발표',
  '그래프와 수치 읽어 주기',
  '차트를 처음 보는 청중에게 축과 단위를 알려 주고 중요한 변화를 가리킨다.',
  `The horizontal axis shows weeks since the launch.|가로축은 출시 후 경과한 주를 나타냅니다.
Each dot represents a single customer visit.|점 하나는 고객 방문 한 건을 뜻합니다.
The dashed line marks our target response time.|점선은 목표 응답 시간을 표시합니다.
Notice the jump just after the holiday weekend.|연휴 직후 수치가 급등한 부분을 봐 주세요.
The shaded area shows the range we usually see.|음영 부분은 평소 관찰되는 범위를 보여 줍니다.
These values are in thousands of dollars.|이 값들의 단위는 천 달러입니다.
The bars show volume, while the line tracks the average wait.|막대는 처리량을, 선은 평균 대기 시간을 보여 줍니다.
Read this table from left to right across each row.|표는 각 행을 왼쪽에서 오른쪽으로 보시면 됩니다.
The gap narrowed even as both teams got faster.|두 팀 모두 속도가 빨라졌고 팀 간 격차도 줄었습니다.
The flat section is a pause in reporting.|그래프가 평평한 구간은 보고가 일시 중단된 기간입니다.
We're comparing the same stores across both periods.|두 기간 모두 동일한 매장들을 비교하고 있습니다.
The total at the bottom includes online orders.|맨 아래 합계에는 온라인 주문도 포함돼 있습니다.
The steepest drop happened in the first fortnight.|가장 가파른 하락은 첫 2주 동안 나타났습니다.
The median tells a different story from the average.|중앙값을 보면 평균을 봤을 때와는 양상이 다릅니다.
I highlighted the quarter when the new policy took effect.|새 정책이 시행된 분기를 강조 표시했습니다.
The change from ten to twelve percent is two percentage points.|10%에서 12%로 바뀌면 2%포인트 오른 것입니다.
There are two scales here, so check the label beside each line.|척도가 둘이니 각 선 옆의 라벨을 확인해 주세요.
Only the dark bars are based on a full month of data.|짙은 막대만 한 달 전체 데이터를 바탕으로 합니다.
The final column shows the difference in minutes.|마지막 열은 차이를 분 단위로 보여 줍니다.
The main point is that the queue clears sooner each day.|핵심은 매일 대기 줄이 전보다 빨리 해소된다는 점입니다.`,
);

group(
  '발표',
  '자료 해석의 한계 밝히기',
  '설문이나 실험 결과를 소개하며 표본과 측정의 한계를 설명한다.',
  `We heard from current users only.|현재 사용자들의 의견만 들었습니다.
This chart shows an association. The cause is still unclear.|이 차트는 연관성을 보여 주며 원인은 아직 분명하지 않습니다.
The sample was too small to break down by region.|표본이 너무 작아 지역별로 나누기 어려웠습니다.
Some respondents skipped this question.|응답자 일부는 이 문항에 답하지 않았습니다.
We changed the wording halfway through the survey.|설문 도중에 문항 표현을 바꿨습니다.
The apparent dip comes from a change in how we count returns.|반품 집계 방식이 바뀌면서 수치가 하락한 것처럼 보입니다.
These figures exclude customers who left before checkout.|이 수치에는 결제 전에 이탈한 고객이 포함되지 않습니다.
We don't yet know if the pattern will hold through winter.|이 양상이 겨울까지 이어질지는 아직 모릅니다.
Treat the final week as a preliminary reading.|마지막 주 수치는 잠정치로 봐 주세요.
One unusually large order accounts for most of the increase.|증가분의 대부분은 이례적으로 큰 주문 한 건에서 나왔습니다.
The interviews tell us why some people struggled.|인터뷰를 통해 일부 사람들이 어려움을 겪은 이유를 알 수 있습니다.
We measured the wait from the first reply onward.|첫 답변이 온 시점부터 대기 시간을 측정했습니다.
Teams opted in, so the group may be unusually motivated.|팀들이 자원해 참여했기 때문에 평소보다 의욕적인 집단일 수 있습니다.
The figures are rounded, so the percentages may not add up exactly.|반올림한 값이라 백분율 합계가 정확히 맞지 않을 수 있습니다.
We couldn't match every response to a completed order.|모든 응답을 완료된 주문과 연결할 수는 없었습니다.
This is a snapshot taken before the price change.|이 자료는 가격 변경 전 한 시점의 상황을 담았습니다.
There was no comparison group in the first round.|첫 회차에는 비교 집단이 없었습니다.
The records show when the ticket closed, not when work finished.|기록에 남는 건 실제 작업 완료 시점이 아니라 접수 건이 종결된 시점입니다.
We should verify that finding with a second sample.|두 번째 표본으로 그 결과를 확인할 필요가 있습니다.
My confidence is higher in the direction than in the exact figure.|정확한 수치보다는 변화의 방향을 더 확신합니다.`,
);

group(
  '발표',
  '시제품을 시연하기',
  '실제 사용 장면을 따라 시제품을 보여 주고 아직 구현 중인 부분을 구분한다.',
  `I'll demonstrate this from the perspective of a new employee.|신입 직원 관점에서 시연해 보겠습니다.
Imagine you've just received a request with no reference number.|참조 번호 없이 요청을 막 받았다고 생각해 보세요.
I start by opening the most recent message.|먼저 가장 최근 메시지를 열겠습니다.
Watch what happens when I leave that field blank.|그 칸을 비워 두면 어떻게 되는지 봐 주세요.
The system fills in the address from the previous order.|시스템이 이전 주문에서 주소를 가져와 채웁니다.
I can undo that without starting over.|처음부터 다시 하지 않아도 그 작업을 취소할 수 있습니다.
This screen uses sample records for the demonstration.|이 화면은 시연용 예시 기록을 사용합니다.
The confirmation email is simulated in this build.|이 버전에서는 확인 이메일 발송을 모의로 처리합니다.
The customer sees a simpler version of this page.|고객에게는 이 페이지가 더 단순한 형태로 보입니다.
I'll switch roles so you can see the approval step.|승인 단계를 보실 수 있게 역할을 바꾸겠습니다.
Notice that I never have to retype the order number.|주문 번호를 다시 입력할 일이 없다는 점을 봐 주세요.
Here's how I get back if I select the wrong account.|계정을 잘못 골랐을 때는 이렇게 돌아갑니다.
We keep the draft even if the browser closes.|브라우저가 닫혀도 초안은 보존됩니다.
What would you expect this button to do?|이 버튼을 누르면 어떤 일이 일어나리라 예상하시나요?
Would anyone like to try the next step?|다음 단계를 직접 해 보실 분 계신가요?
That delay is coming from the demo connection.|지금 지연은 시연용 연결 상태 때문에 생긴 것입니다.
I have a recording in case the live demo stalls.|실시간 시연이 멈출 경우에 대비해 녹화본을 준비했습니다.
The mobile view puts the same control at the bottom.|모바일 화면에서는 같은 조작 버튼이 아래쪽에 있습니다.
I'll reset the example so we can try the other route.|다른 경로도 시도해 볼 수 있게 예시를 초기화하겠습니다.
That completes the journey from request to receipt.|이렇게 요청에서 수령까지의 과정이 끝납니다.`,
);

group(
  '발표',
  '사례로 효과 설명하기',
  '한 팀이나 고객의 경험을 골라 도입 전후에 무엇이 달라졌는지 구체적으로 보여 준다.',
  `Let me tell you about a team that tried this last month.|지난달 이 방법을 시도한 팀 이야기를 들려 드리겠습니다.
Their day used to start with a search for missing paperwork.|그 팀은 예전에는 누락된 서류를 찾으며 하루를 시작했습니다.
The turning point came when they watched a shift change.|교대 근무가 바뀌는 현장을 지켜본 것이 전환점이었습니다.
One small change removed a whole approval step.|작은 변경 하나로 승인 단계가 하나 통째로 없어졌습니다.
Here's a customer comment that captures the difference.|달라진 점을 잘 보여 주는 고객 의견이 있습니다.
We have permission to share this account of what happened.|이 사례의 경위를 공개해도 된다는 허락을 받았습니다.
I've removed the details that could identify the client.|고객을 알아볼 수 있는 세부 정보는 삭제했습니다.
They expected speed to matter most, but predictability mattered more.|그들은 속도가 가장 중요할 줄 알았지만 예측 가능성이 더 중요했습니다.
The first attempt failed because no one owned the final check.|최종 점검 담당자가 없어 첫 시도는 실패했습니다.
What surprised us was how little training the team needed.|팀에 필요한 교육이 아주 적었다는 점이 뜻밖이었습니다.
Let me show you the before-and-after view.|변경 전과 후의 모습을 보여 드리겠습니다.
The customer no longer had to explain the issue from scratch.|고객은 더 이상 문제를 처음부터 다시 설명할 필요가 없어졌습니다.
Their feedback led us to move the warning earlier.|그들의 피드백에 따라 경고를 더 이른 단계에 표시했습니다.
It took a second trial to see the full benefit.|두 번째 시도에서야 효과를 온전히 확인했습니다.
This example matters because the same handoff exists in every branch.|모든 지점에 같은 인수인계 과정이 있어 이 사례가 중요합니다.
The team kept one manual check for unusual cases.|그 팀은 예외적인 경우를 위해 수동 확인 절차 하나를 남겼습니다.
Here is the actual message that prompted the redesign.|이것이 재설계의 계기가 된 실제 메시지입니다.
Their busiest day gave us the clearest test.|그 팀이 가장 바빴던 날이 가장 확실한 시험대였습니다.
The improvement held even after the original lead moved on.|초기 책임자가 떠난 뒤에도 개선 효과는 이어졌습니다.
There's one lesson from that story we can apply immediately.|그 사례에서 바로 적용할 수 있는 교훈이 하나 있습니다.`,
);

group(
  '발표',
  '권고안과 투자 요청 제시하기',
  '의사결정자 앞에서 권고안의 근거와 투입 자원, 승인받고 싶은 범위를 명확히 한다.',
  `I'm asking for approval to run a limited trial.|제한된 범위에서 시범 운영을 할 수 있도록 승인을 요청드립니다.
Our recommendation is to start where complaints are most frequent.|불만이 가장 자주 발생하는 곳에서 시작할 것을 권합니다.
The request covers training time as well as equipment.|요청 범위에는 장비와 교육 시간이 모두 포함됩니다.
Here's what we can deliver within the current budget.|현재 예산으로 제공할 수 있는 범위는 이렇습니다.
We need a sponsor who can resolve issues across teams.|팀 간 문제를 조율할 권한이 있는 후원 책임자가 필요합니다.
The first payment would be due after the trial report.|첫 지급 시점은 시범 운영 보고서 제출 후입니다.
Waiting another quarter would push us past the renewal date.|한 분기를 더 기다리면 갱신일을 넘기게 됩니다.
The expected saving comes mainly from fewer repeat visits.|예상 절감액은 주로 재방문 감소에서 나옵니다.
We would stop the trial if waiting times increased.|대기 시간이 늘어나면 시범 운영을 중단할 계획입니다.
There's a cheaper option if we narrow the scope.|범위를 줄이면 비용이 더 적게 드는 안도 있습니다.
A yes today allows us to reserve the training room.|오늘 승인해 주시면 교육장을 예약할 수 있습니다.
We're seeking a decision on the pilot sites only.|이번에 결정해 주실 사항은 시범 운영 지점뿐입니다.
We can absorb the first phase within existing staff hours.|첫 단계는 기존 인력의 근무 시간 안에 소화할 수 있습니다.
The proposal leaves room to change vendors later.|이 제안은 나중에 공급업체를 바꿀 여지를 남겨 둡니다.
Here's the cost of doing nothing for six months.|6개월 동안 조치하지 않을 때 드는 비용은 이렇습니다.
The benefit depends on both regions adopting the same process.|두 지역 모두 같은 절차를 도입해야 그 효과를 얻을 수 있습니다.
I'd welcome a narrower approval if the full request feels premature.|전체 승인이 이르다고 보신다면 범위를 좁혀 승인해 주셔도 좋습니다.
We'll report against these measures before asking for more funding.|추가 자금을 요청하기 전에 이 지표에 따른 성과를 보고드리겠습니다.
Who should receive the written proposal after this meeting?|회의 후 서면 제안서는 누구에게 보내면 될까요?
What else would you need in order to authorize the trial?|시범 운영을 승인하시려면 어떤 정보가 더 필요하신가요?`,
);

group(
  '발표',
  '현장 질문 처리하기',
  '발표 후 질문의 의도를 정확히 이해하고 근거가 있는 답과 확인이 필요한 답을 구분한다.',
  `Could you repeat the question for the people at the back?|뒤쪽 분들도 들으실 수 있게 질문을 다시 말씀해 주시겠어요?
Let me check that I've understood what you're asking.|제가 질문의 뜻을 제대로 이해했는지 확인하겠습니다.
I'll take the two parts of your question separately.|질문의 두 부분에 나누어 답하겠습니다.
The short answer is yes, under the current terms.|짧게 답하면 현재 조건에서는 가능합니다.
I don't have the exact breakdown with me.|지금은 정확한 세부 내역을 갖고 있지 않습니다.
I can show you the calculation after the session.|발표가 끝난 뒤 계산 과정을 보여 드릴 수 있습니다.
Does that get at the concern behind your question?|그 답이 질문하신 취지의 우려를 해소하는 데 도움이 되나요?
We did consider that, and here's why we ruled it out.|그 안도 검토했고, 다음과 같은 이유로 제외했습니다.
The answer depends on which customer group you mean.|어느 고객군을 뜻하시는지에 따라 답이 달라집니다.
I can speak to the findings. Our partner can explain the method.|결과는 제가 답하고 방법은 협력사가 설명할 수 있습니다.
Could you give me a situation where you'd expect that to happen?|어떤 상황에서 그런 일이 생길 거라고 보시는지 예를 들어 주실래요?
I see a related question in the front row.|앞줄에서 관련 질문이 있는 것 같네요.
Let me bring the chart back up to answer that.|그 질문에 답하기 위해 차트를 다시 띄우겠습니다.
That's beyond what our study measured.|그 부분은 저희 연구에서 측정한 범위를 벗어납니다.
I owe you a correction on my earlier answer.|앞서 드린 답변을 정정하겠습니다.
May I check the source before I quote a figure?|수치를 말씀드리기 전에 출처를 확인해도 될까요?
Would anyone from operations like to add to that answer?|그 답변에 운영팀에서 보태 주실 내용이 있을까요?
I'll take one last question before we close.|마치기 전에 질문을 하나만 더 받겠습니다.
Let's use the remaining time for questions that affect the decision.|남은 시간에는 결정에 영향을 주는 질문을 받겠습니다.
If you share your email, I'll send the reference I mentioned.|이메일 주소를 알려 주시면 말씀드린 참고 자료를 보내 드리겠습니다.`,
);

group(
  '발표',
  '청중에게 맞춰 난이도 조절하기',
  '전문가와 비전문가가 함께 듣는 자리에서 낯선 용어를 풀고 설명의 깊이를 조절한다.',
  `How familiar are you with the current booking process?|현재 예약 절차를 어느 정도 알고 계신가요?
Let me put that in everyday terms.|그 말을 일상적인 표현으로 풀어 보겠습니다.
Think of the buffer as an extra shelf for busy days.|완충 공간은 바쁜 날을 위한 여분의 선반이라고 생각하시면 됩니다.
I'll spell out the abbreviation the first time it comes up.|약어는 처음 나올 때 원래 표현을 말씀드리겠습니다.
You don't need the formula to follow the next example.|다음 예시는 공식을 모르셔도 이해하실 수 있습니다.
For people who work with these figures, the raw file is available.|수치를 직접 다루시는 분들께는 원자료 파일을 드릴 수 있습니다.
Shall I slow down on the approval rules?|승인 규칙은 조금 천천히 설명드릴까요?
I can go into more detail on whichever step is new to you.|생소하신 단계는 어디든 더 자세히 설명드릴 수 있습니다.
In our team, a case means one reported problem.|저희 팀에서 한 건이란 접수된 문제 하나를 뜻합니다.
A smaller branch would use the same idea on a different scale.|작은 지점에서는 같은 방식을 규모에 맞춰 적용합니다.
Here's a practical example from a morning shift.|오전 근무에서 나온 실제적인 예를 들어 보겠습니다.
If you're looking at this as a manager, focus on the second row.|관리자 관점에서 보신다면 두 번째 행에 주목해 주세요.
Let me swap the technical diagram for a simpler sketch.|기술 도식 대신 좀 더 단순한 그림을 보여 드리겠습니다.
What term does your team use for this step?|이 단계는 여러분 팀에서 뭐라고 부르시나요?
You'll find definitions in the margin of the handout.|배포 자료의 여백에 용어 설명을 넣어 뒀습니다.
I'm going to read the labels aloud as we go.|진행하면서 항목 이름을 소리 내어 읽겠습니다.
For those listening without slides, the line turns upward here.|슬라이드 없이 듣는 분들을 위해 설명드리면 여기서 선이 위로 향합니다.
Would a worked example make this clearer?|풀이 과정을 담은 예시가 있으면 더 이해하기 쉬울까요?
Let me rephrase that without the shorthand.|줄임말 없이 다시 말씀드리겠습니다.
I'll send a version your local team can adapt.|현지 팀에서 고쳐 쓸 수 있는 버전을 보내 드리겠습니다.`,
);

group(
  '발표',
  '발표 종료와 자료 인계하기',
  '발표 말미에 핵심 내용을 압축하고 청중이 다음에 취할 행동과 자료 위치를 안내한다.',
  `If you remember one thing, remember where the delay begins.|한 가지만 기억하신다면 지연이 어디서 시작되는지 기억해 주세요.
Let me close with the result we hope to see.|기대하는 결과를 말씀드리며 마무리하겠습니다.
The practical takeaway is to check availability before quoting a date.|실무에서는 날짜를 안내하기 전에 가능 여부를 확인해 주세요.
I've put the checklist on the final page.|마지막 페이지에 체크리스트를 넣었습니다.
Please try the first step on a real request this week.|이번 주 실제 요청 한 건에 첫 단계를 적용해 보세요.
I'd be interested to hear where the instructions fall short.|안내가 부족한 부분이 어디였는지 듣고 싶습니다.
You can use the examples in your own team briefings.|여기 나온 예시는 팀 브리핑에 사용하셔도 됩니다.
I'll circulate an accessible copy of the slides.|접근성을 고려한 슬라이드 사본을 보내 드리겠습니다.
The notes include links to the original data.|발표 노트에 원본 데이터 링크가 있습니다.
Please use the dated version when you share the deck.|슬라이드 자료를 공유하실 때는 날짜가 표시된 버전을 사용해 주세요.
I'd like each team to nominate one contact by Friday.|각 팀에서 금요일까지 연락 담당자 한 분을 지정해 주시면 좋겠습니다.
We can book a walkthrough for teams that need more support.|도움이 더 필요한 팀에는 별도 안내 일정을 잡을 수 있습니다.
The next update will cover what happened at the pilot sites.|다음 보고에서는 시범 운영 지점의 결과를 다루겠습니다.
You can send questions privately if you'd prefer.|원하시면 질문을 개별적으로 보내 주셔도 됩니다.
I'll stay for a few minutes to discuss individual cases.|개별 사례를 논의할 수 있도록 몇 분 더 남아 있겠습니다.
Can someone collect the questions we didn't reach?|시간이 부족해 다루지 못한 질문을 정리해 주실 분 계신가요?
The summary fits on one page for easy sharing.|쉽게 공유하실 수 있도록 요약을 한 페이지에 담았습니다.
I'll make the change you suggested before sending the slides.|슬라이드를 보내기 전에 제안하신 내용을 반영하겠습니다.
Thank you to the colleagues who let us observe their work.|업무를 관찰할 수 있도록 협조해 주신 동료분들께 감사드립니다.
With that, I'll turn the session back over to our host.|이것으로 발표를 마치고 진행자께 다시 넘기겠습니다.`,
);

group(
  '의사결정',
  '선택지의 범위 정하기',
  '여러 제안이 섞인 상태에서 서로 비교할 수 있게 선택지와 결정 범위를 정리한다.',
  `Are these genuinely different options or versions of the same idea?|이것들은 실제로 다른 선택지인가요, 같은 아이디어의 변형인가요?
Keeping the current arrangement is an option too.|현재 방식을 유지하는 것도 선택지입니다.
Could we separate the venue decision from the date?|장소 결정과 날짜 결정을 나눌 수 있을까요?
What's off the table before we go any further?|더 검토하기 전에 이미 제외된 안이 무엇인가요?
We have room for a phased approach here.|여기서는 단계적으로 진행하는 방법도 가능합니다.
Can we combine the strongest parts of both proposals?|두 제안에서 가장 좋은 부분을 조합할 수 있을까요?
I wouldn't rule out extending the trial.|시범 운영을 연장하는 방안도 열어 두고 싶습니다.
Which choices are still ours to make?|아직 우리가 정할 수 있는 부분은 무엇인가요?
The contract limits our options for an early exit.|계약 때문에 중도 해지 선택지가 제한됩니다.
If we choose the site now, can we choose the equipment later?|지금 장소를 정하고 장비는 나중에 골라도 되나요?
We seem to be treating this as an all-or-nothing choice.|우리가 이걸 전부 하거나 아예 안 하는 양자택일로 보는 것 같아요.
Could a temporary arrangement buy us some time?|임시 방안을 쓰면 시간을 좀 벌 수 있을까요?
Which option would leave the door open to expansion?|어떤 안이 확장 가능성을 열어 둘까요?
Doing both would require another team.|둘 다 하려면 팀이 하나 더 필요합니다.
Let's give each option a name we can use consistently.|각 선택지를 일관되게 지칭할 이름부터 붙이죠.
Before adding another option, what gap would it fill?|선택지를 더하기 전에 그 안이 어떤 빈틈을 채울지 짚어 볼까요?
The long-term policy can wait until after the pilot.|장기 정책은 시범 운영이 끝난 뒤 정해도 됩니다.
Is the supplier fixed, or can we still seek alternatives?|공급업체가 정해졌나요, 아니면 다른 곳도 알아볼 수 있나요?
Walk us through what staying put would mean.|현 상태를 유지하면 실제로 어떻게 되는지 설명해 주세요.
Let's narrow the list to options we could actually deliver.|실제로 실행할 수 있는 안만 남기죠.`,
);

group(
  '의사결정',
  '판단 기준의 우선순위 합의하기',
  '의견을 모으기 전에 꼭 충족할 조건과 서로 절충할 수 있는 조건을 구분한다.',
  `What would make an option unacceptable from the outset?|처음부터 어떤 조건이면 그 안을 받아들일 수 없나요?
Is reliability a requirement or a preference here?|여기서 안정성은 필수 조건인가요, 선호 사항인가요?
I'd give ease of maintenance more weight.|저는 유지보수의 용이성에 더 비중을 두겠습니다.
How much flexibility do we have on the start date?|시작일은 얼마나 조정할 수 있나요?
Can we agree on the criteria before we score the bids?|입찰안에 점수를 매기기 전에 기준부터 합의할까요?
Lowest initial cost doesn't capture the ongoing workload.|초기 비용이 가장 낮다는 기준만으로는 지속적인 업무 부담을 반영할 수 없습니다.
The service agreement sets the longest a customer should wait for a reply.|고객이 답변을 기다리는 최대 시간은 서비스 계약에 정해져 있습니다.
If two options tie, what breaks the tie?|두 안이 동점이면 무엇을 기준으로 가를까요?
Which factor matters most to the people on call?|당직을 서는 분들에게 가장 중요한 요소는 무엇인가요?
Can we express that preference in measurable terms?|그 선호를 측정 가능한 기준으로 표현할 수 있을까요?
For this decision, a missed delivery matters more than a slower one.|이번 판단에서는 배송 지연보다 배송 누락이 더 중요합니다.
Are we judging the first year or the full life of the contract?|첫해만 기준으로 보나요, 계약 전체 기간을 보나요?
I'd treat accessibility as a condition for entry.|저는 접근성을 기본 통과 조건으로 보겠습니다.
Our teams appear to be optimizing for different things.|팀마다 가장 중시하는 결과가 다른 것 같아요.
Should local teams be able to change it themselves?|현지 팀이 직접 변경할 수 있어야 하나요?
Let's test the criteria against a real example.|실제 사례에 기준을 적용해 보죠.
A small price difference wouldn't outweigh the support gap for me.|저라면 작은 가격 차이보다 지원 수준의 격차를 더 중요하게 보겠습니다.
What level of disruption would be reasonable during the switch?|전환 과정에서 어느 정도의 업무 차질까지 감수할 만할까요?
Would the same rule apply to a smaller office?|규모가 작은 사무실에도 같은 기준이 적용되나요?
I'll document why we gave continuity the highest weight.|업무 연속성에 가장 높은 비중을 둔 이유를 기록하겠습니다.`,
);

group(
  '의사결정',
  '대안 간 손익 비교하기',
  '비용과 속도, 품질처럼 서로 충돌하는 요소를 같은 전제로 놓고 비교한다.',
  `What do we gain by moving the deadline forward?|기한을 앞당기면 어떤 이점이 있나요?
The cheaper plan would leave weekends uncovered.|더 저렴한 안을 택하면 주말에 대응할 인력이 비게 됩니다.
We're buying more flexibility at a higher monthly cost.|월 비용을 더 내고 유연성을 확보하는 셈입니다.
Which estimate includes the cost of switching?|전환 비용까지 포함한 견적은 어느 쪽인가요?
Can we compare the two offers on a like-for-like basis?|두 제안을 동일한 조건으로 비교해 볼 수 있을까요?
The faster route gives us less time to train new staff.|빠른 방식을 택하면 신규 인력을 교육할 시간이 줄어듭니다.
What's the opportunity cost of assigning our only analyst?|유일한 분석 담당자를 투입하면 다른 어떤 일을 포기해야 하나요?
Option B looks better if demand stays flat.|수요가 그대로면 B안이 더 유리해 보입니다.
The saving disappears once shipping is included.|배송비까지 포함하면 절감 효과가 사라집니다.
Which trade-off would be hardest to explain to customers?|무엇을 포기한다고 했을 때 고객에게 설명하기 가장 어려울까요?
We'd gain capacity but lose some control over scheduling.|처리 능력은 늘겠지만 일정 조정 권한은 일부 줄어듭니다.
Let's put the one-time costs in a separate row.|일회성 비용은 별도 행에 표시하죠.
Does the premium include coverage we already have?|추가 요금에 이미 갖춘 보장 항목도 포함돼 있나요?
Which route causes the least disruption during the transition?|전환 기간에 업무 차질이 가장 적은 경로는 어느 쪽인가요?
The two bids assume different levels of support.|두 입찰안은 서로 다른 지원 수준을 전제로 합니다.
How much lead time would we lose if we waited?|기다리면 미리 준비할 시간이 얼마나 줄어들까요?
That benefit comes at the expense of local flexibility.|그 이점을 얻으려면 현지의 재량을 일부 포기해야 합니다.
Could we price the difference per completed order?|차액을 완료 주문 한 건당 비용으로 계산해 볼까요?
Keeping both systems running would double the checks.|두 시스템을 함께 운영하면 확인 작업이 두 배가 됩니다.
On balance, I'd accept the slower start for a smoother handover.|전체적으로 보면 인수인계를 원활하게 하기 위해 더딘 시작은 감수하겠습니다.`,
);

group(
  '의사결정',
  '근거와 가정 가려내기',
  '결정 자료를 검토하며 무엇을 관찰했고 무엇을 아직 추정하는지 확인한다.',
  `What evidence would distinguish these two explanations?|이 두 설명 중 어느 쪽이 맞는지 가려 줄 근거는 무엇인가요?
We're taking repeat demand for granted here.|여기서는 반복 수요가 생길 걸 당연하게 전제하고 있습니다.
When did we last check that assumption?|그 가정을 마지막으로 확인한 게 언제인가요?
Do we know why those customers chose the higher tier?|그 고객들이 더 높은 등급을 고른 이유를 알고 있나요?
Is the estimate based on orders or on inquiries?|그 추정치는 주문 기준인가요, 문의 기준인가요?
What would we expect to see if our theory were wrong?|우리 설명이 틀렸다면 어떤 현상이 나타날까요?
One positive review is encouraging, but I'd like a broader sample.|긍정적인 평가 한 건은 고무적이지만 더 폭넓은 표본을 보고 싶어요.
Could we check that against the original tickets?|원래 접수 내역과 대조해 볼 수 있을까요?
The two reports use different cutoff dates.|두 보고서의 집계 마감일이 서로 다릅니다.
Which part of the forecast is most sensitive to price?|예측에서 가격에 가장 민감한 부분은 어디인가요?
I haven't seen anything that supports that figure yet.|아직 그 수치를 뒷받침하는 자료를 보지 못했습니다.
Can we hear from someone who chose not to renew?|갱신하지 않은 분의 이야기도 들어볼 수 있을까요?
The interviews suggest a pattern worth checking.|인터뷰에서 확인해 볼 만한 양상이 나타났습니다.
Would last year's demand be a fair baseline?|지난해 수요를 기준선으로 삼아도 괜찮을까요?
We should account for the extra shift before crediting the new tool.|성과를 새 도구 덕으로 보기 전에 추가 근무조의 영향도 고려해야 합니다.
What's the simplest way to validate that number?|그 수치를 확인할 수 있는 가장 간단한 방법은 무엇인가요?
Is that firsthand feedback or something we heard through a partner?|그건 직접 들은 피드백인가요, 협력사를 거쳐 들은 내용인가요?
How recent does the evidence need to be for this decision?|이 결정에는 얼마나 최근의 근거가 필요한가요?
Can we mark that as an assumption in the forecast?|예측 자료에 그 부분을 가정으로 표시할 수 있을까요?
I'd revise my recommendation if cancellations rose again.|취소가 다시 늘어나면 제 권고를 수정하겠습니다.`,
);

group(
  '의사결정',
  '불확실성 아래 결정하기',
  '데이터가 다 모이지 않았을 때 감수할 위험과 다음에 확인할 신호를 정한다.',
  `What do we have to decide before the missing figures arrive?|빠진 수치가 들어오기 전에 무엇을 결정해야 하나요?
We can make a provisional call and set a review date.|잠정적으로 결정하고 재검토 날짜를 잡을 수 있습니다.
What's the worst plausible outcome if we're wrong?|우리가 틀렸을 때 현실적으로 가능한 최악의 결과는 무엇인가요?
The range matters more than a single forecast here.|여기서는 예측값 하나보다 가능한 범위가 더 중요합니다.
How quickly would we know if demand fell short?|수요가 기대에 못 미친다면 얼마나 빨리 알 수 있을까요?
Would a small test give us enough information to proceed?|작게 시험해 보면 진행 여부를 판단할 만큼 정보가 생길까요?
How much would another week of research change the decision?|일주일 더 조사하면 결정에 얼마나 차이가 생길까요?
I can live with the uncertainty if we cap the first order.|첫 주문 수량에 상한을 두면 그 불확실성을 감수할 수 있어요.
Which assumption creates the biggest downside?|어떤 가정이 틀릴 때 손실이 가장 클까요?
Let's keep some room in the schedule for surprises.|예상 밖의 상황을 위해 일정에 여유를 좀 남겨 두죠.
We'd be committing to staff before we know the volumes.|물량을 알기 전에 인력 투입을 확정하게 됩니다.
What would buying more time actually cost us?|시간을 더 확보하려면 실제로 얼마나 들까요?
Is there a warning sign we could monitor daily?|매일 살펴볼 수 있는 경고 신호가 있을까요?
I wouldn't put a precise probability on that yet.|아직 그 가능성을 정확한 확률로 표현하기는 어렵습니다.
Can we insure against the downside without delaying the launch?|출시를 미루지 않고도 손실 가능성에 대비할 수 있나요?
The first choice is easy to reverse if the forecast changes.|첫 번째 선택은 예측이 달라지면 쉽게 되돌릴 수 있습니다.
I'd like a fallback that doesn't rely on overtime.|초과 근무에 의존하지 않는 대비책이 있으면 좋겠습니다.
Some uncertainty will remain even after the trial.|시범 운영을 해도 불확실성이 일부 남을 겁니다.
Let's make the call using the best information available today.|오늘 확보한 최선의 정보를 바탕으로 결정하죠.
We'll revisit the staffing level when actual orders come in.|실제 주문이 들어오면 인력 규모를 다시 검토하겠습니다.`,
);

group(
  '의사결정',
  '승인권과 책임 확인하기',
  '실행 담당자와 승인권자가 다를 때 누구에게 어떤 결정을 맡길지 명확히 한다.',
  `Who has the final say on changes to the return policy?|반품 정책 변경은 누가 최종 결정하나요?
I can recommend a supplier, but finance must approve the spend.|공급업체는 제가 추천할 수 있지만 지출 승인은 재무팀이 해야 합니다.
Can the regional lead sign off within that limit?|그 한도 안에서는 지역 책임자가 승인할 수 있나요?
Whose input is essential before we go ahead?|진행하기 전에 반드시 의견을 들어야 할 분은 누구인가요?
Does the chair have a casting vote if we're tied?|표가 같으면 의장이 결정표를 행사하나요?
I'd like the people doing the work to shape the decision.|실제 작업을 맡을 분들이 결정 과정에 참여했으면 합니다.
Which part can I authorize on my own?|제가 단독으로 승인할 수 있는 부분은 어디인가요?
Could we name one person accountable for the outcome?|결과에 최종 책임을 질 분을 한 명 정할까요?
I'll seek written approval before we place the order.|발주하기 전에 서면 승인을 받겠습니다.
Is the deputy authorized to act while our lead is away?|책임자 부재 중에 대리인에게 대신 결정할 권한이 있나요?
The committee sets policy. Site managers handle exceptions.|위원회가 정책을 정하고 현장 관리자가 예외 건을 처리합니다.
Do local branches have a say in how the budget is split?|예산 배분에 현지 지점도 의견을 낼 권한이 있나요?
I don't want to promise something beyond my authority.|제 권한을 넘는 약속은 하고 싶지 않습니다.
Who's responsible for notifying the teams affected by the change?|변경 영향을 받는 팀에 알릴 책임은 누구에게 있나요?
We need the building owner's consent before making alterations.|시설을 변경하기 전에 건물주의 동의가 필요합니다.
Can we settle the routine cases at team level?|일상적인 건은 팀 차원에서 결정해도 될까요?
Is a verbal go-ahead enough to reserve the space?|장소를 예약하는 데 구두 승인만으로 충분한가요?
What happens if the two approvers give conflicting directions?|두 승인권자의 지시가 엇갈리면 어떻게 하나요?
I'll bring the recommendation to the person who controls the budget.|예산 결정권자에게 권고안을 전달하겠습니다.
Please copy me on the approval so I can act on it.|승인 연락에 저도 참조해 주시면 바로 조치하겠습니다.`,
);

group(
  '의사결정',
  '보류나 거절을 설명하기',
  '완성도가 부족하거나 맞지 않는 제안에 이유를 설명하고 다시 검토할 조건을 제시한다.',
  `I'd like to hold off until we know the renewal cost.|갱신 비용을 알 때까지 결정을 미루고 싶습니다.
Can we table this until the revised quote arrives?|수정 견적이 올 때까지 이 안건을 보류할 수 있을까요?
We can't commit to that volume at this stage.|현 단계에서는 그 물량을 확약할 수 없습니다.
What would need to change for this to go ahead?|이 안을 진행하려면 무엇이 달라져야 하나요?
I'm comfortable declining the offer as it stands.|현재 조건이라면 이 제안을 거절해도 괜찮다고 봅니다.
The timing is the obstacle for us.|저희에게 걸림돌은 시점입니다.
Could we preserve the proposal for the next planning cycle?|다음 계획 주기에 검토하도록 제안서를 남겨 둘까요?
Let's avoid asking the team to rework a bid we won't accept.|받아들일 생각이 없는 입찰안을 팀에 다시 작성해 달라고 하지는 맙시다.
A longer trial wouldn't resolve the pricing issue.|시범 기간을 늘려도 가격 문제는 해결되지 않습니다.
I'd prefer a clear no to an open-ended delay.|기약 없이 미루기보다는 명확히 거절하는 편이 좋겠습니다.
We can revisit it if the supplier removes the minimum order.|공급업체가 최소 주문 조건을 없애면 다시 검토할 수 있습니다.
How can we explain the reason without closing the door?|앞으로의 가능성은 남기면서 이유를 어떻게 설명하면 좋을까요?
There's no budget left for a second location this year.|올해는 두 번째 장소에 쓸 예산이 남아 있지 않습니다.
I need more than a verbal estimate to support this.|제가 이 안을 지지하려면 구두 견적 이상의 근거가 필요합니다.
Can we offer a smaller commitment in the meantime?|그동안 규모를 줄인 약속을 제안할 수 있을까요?
The proposal doesn't yet address the maintenance burden.|이 제안은 아직 유지보수 부담을 다루지 않았습니다.
I'll let the bidders know before they spend more time on it.|입찰 업체들이 시간을 더 쓰기 전에 결과를 알리겠습니다.
Shall we set a date to decide whether to reopen this?|이 문제를 다시 논의할지 정할 날짜를 잡을까요?
We passed on the discount because the contract tied us in for too long.|계약에 묶이는 기간이 너무 길어 할인 제안을 받지 않았습니다.
Thank you for revising it. We still can't approve the additional cost.|수정해 주셔서 감사합니다. 추가 비용은 여전히 승인하기 어렵습니다.`,
);

group(
  '의사결정',
  '합의 수준 확인하기',
  '참석자의 침묵을 동의로 오해하지 않도록 우려와 지지 수준을 확인하고 결정한다.',
  `Can everyone support this even if it wasn't their first choice?|가장 원하던 안이 아니어도 모두 지지하실 수 있나요?
I can go along with it if the trial has a clear end date.|시범 운영 종료일이 분명하면 저도 따를 수 있습니다.
Is that a preference or something you couldn't support?|선호의 문제인가요, 아니면 지지하기 어려운 조건인가요?
I heard no objections, but I'd like an explicit response.|이의가 나오지는 않았지만 명확한 답변을 듣고 싶습니다.
Who still has reservations about proceeding?|진행에 대해 여전히 망설여지는 점이 있는 분 계신가요?
I'm on board with the direction, subject to the final quote.|최종 견적을 확인한다는 조건으로 이 방향에 동의합니다.
Can we agree in principle before we settle the wording?|문구를 확정하기 전에 원칙부터 합의할 수 있을까요?
We have a majority, but the team doing the work is split.|과반은 찬성이지만 실행을 맡을 팀의 의견은 갈려 있습니다.
Could we hear the reason behind the abstention?|기권하신 이유를 들어봐도 될까요?
I'd stand aside on this decision because my team submitted a bid.|저희 팀이 입찰에 참여했으므로 저는 이 결정에서 빠지겠습니다.
Is anyone agreeing on behalf of a team they haven't consulted?|아직 의견을 묻지 않은 팀을 대신해서 동의하시는 분이 있나요?
That's enough support to move into detailed planning.|이 정도 지지면 세부 계획 수립으로 넘어갈 수 있겠습니다.
Which condition would bring you on board?|어떤 조건이라면 동의하실 수 있을까요?
I'd like my concern noted even though I'll support the rollout.|도입에는 협조하겠지만 제 우려는 기록해 주셨으면 합니다.
Are we all on the same page about what was approved?|무엇이 승인됐는지 모두 같은 뜻으로 이해하고 있나요?
I support the trial without committing to a full rollout.|시범 운영은 지지하지만 전면 도입까지 확약하는 것은 아닙니다.
Let's give people a private way to register objections.|개별적으로 이의를 제기할 방법도 마련하죠.
We haven't heard an answer from the weekend supervisors.|주말 근무 감독자들에게는 아직 답을 듣지 못했습니다.
I'll respect the group decision and help put it into practice.|그룹의 결정을 존중하고 실행을 돕겠습니다.
Can I record this as approved with two conditions?|두 가지 조건부 승인으로 기록해도 되나요?`,
);

group(
  '의사결정',
  '결정 근거를 기록하고 전달하기',
  '나중에 결정 과정을 추적할 수 있도록 이유와 적용 범위, 예외를 기록한다.',
  `Let's write down why the faster option was rejected.|더 빠른 방안을 제외한 이유를 적어 두죠.
What wording would make the decision unambiguous?|어떤 문구로 적어야 결정이 모호하지 않을까요?
The decision applies to new bookings from Monday onward.|이 결정은 월요일부터 들어오는 신규 예약에 적용됩니다.
Existing orders stay under the original terms.|기존 주문에는 원래 조건이 계속 적용됩니다.
I'll add a link to the analysis behind the recommendation.|권고안의 근거가 된 분석 자료를 연결해 두겠습니다.
Can you review the decision note before I circulate it?|공유하기 전에 결정 기록을 검토해 주실래요?
We chose the shorter lease because demand is still uneven.|수요가 아직 고르지 않아 더 짧은 임대 기간을 택했습니다.
Please distinguish the approved amount from the estimated total.|승인 금액과 예상 총액을 구분해서 적어 주세요.
Which exceptions should appear in the announcement?|공지에 명시해야 할 예외는 어느 것인가요?
The record should show who approved the change and when.|기록에는 누가 언제 변경을 승인했는지 남겨야 합니다.
I'll keep the earlier proposal with the final decision for context.|맥락을 알 수 있도록 이전 제안도 최종 결정과 함께 보관하겠습니다.
Could we state the effective date in the first paragraph?|첫 문단에 시행일을 명시할까요?
We owe the local managers a reason they can explain to staff.|현지 관리자들이 직원들에게 설명할 수 있도록 이유를 알려 줘야 합니다.
The policy owner will keep the published version up to date.|정책 담당자가 게시된 버전을 최신 상태로 유지합니다.
How should people ask for an exception?|예외 적용은 어떤 방식으로 요청하면 되나요?
Please flag any wording that sounds like a guarantee.|보장한다는 뜻으로 읽히는 문구가 있으면 알려 주세요.
The decision log is the place to check if versions conflict.|버전 간 내용이 충돌하면 결정 기록을 확인하세요.
Can we include the alternatives we seriously considered?|진지하게 검토했던 대안들도 포함할까요?
Our message to customers needs to match the internal guidance.|고객 안내와 내부 지침의 내용이 일치해야 합니다.
I'll mark the old instruction as superseded.|이전 지침은 새 지침으로 대체되었다고 표시하겠습니다.`,
);

group(
  '의사결정',
  '결정 재검토와 방향 전환하기',
  '새 정보가 들어온 뒤 합의했던 판단을 재검토하고 기존 약속에 미치는 영향을 알린다.',
  `The new figures give us a reason to reopen the decision.|새 수치가 나와 결정을 다시 검토할 이유가 생겼습니다.
Which original assumption no longer holds?|처음의 가정 중 더 이상 맞지 않는 것은 무엇인가요?
We agreed to review this if the backlog doubled.|밀린 업무가 두 배가 되면 재검토하기로 했습니다.
I'd like to circle back to the staffing decision now that demand has dropped.|수요가 줄어든 만큼 인력 결정을 다시 짚고 싶습니다.
Before we change course, who's already acted on the old plan?|방향을 바꾸기 전에 기존 계획대로 이미 움직인 분이 누구인가요?
The cost of reversing course is lower before installation starts.|설치를 시작하기 전에는 방향을 되돌리는 비용이 더 적습니다.
What evidence would justify sticking with the current plan?|현재 계획을 유지하려면 어떤 근거가 필요할까요?
Can we pause new orders while we check the figures?|수치를 확인하는 동안 신규 발주를 중지할 수 있을까요?
I'd change the timing and keep the scope intact.|범위는 그대로 두고 시점만 바꾸겠습니다.
The reason we rejected that option has now disappeared.|그 안을 제외했던 이유가 이제 사라졌습니다.
Is this a lasting change in demand or a temporary spike?|지속적인 수요 변화인가요, 일시적인 급증인가요?
We should notify the sites before they book travel.|현장 팀에서 출장을 예약하기 전에 알려야 합니다.
I stand by the original call based on what we knew then.|당시 알고 있던 정보를 기준으로는 원래 판단이 타당했다고 봅니다.
What can we reuse if we switch to the other approach?|다른 방식으로 전환하면 무엇을 재활용할 수 있나요?
Would a change now break any commitments already made?|지금 변경하면 이미 한 약속 중 지키지 못할 것이 있나요?
Let's give the revised plan its own review date.|수정안의 검토일도 따로 정하죠.
Our first milestone is still valid under the new approach.|새 방식에서도 첫 번째 중간 목표는 여전히 유효합니다.
Can we explain why the recommendation changed in one sentence?|권고안이 달라진 이유를 한 문장으로 설명할 수 있을까요?
I'll update the forecast once the change is confirmed.|변경이 확정되면 예측 자료를 갱신하겠습니다.
Who needs to acknowledge the new direction before work restarts?|업무 재개 전에 누가 새 방향을 확인해야 하나요?`,
);

group(
  '부서 간 협업',
  '타 팀에 인수인계하기',
  '업무가 다른 팀으로 넘어갈 때 현황, 남은 일, 인수 확인 방법을 전달한다.',
  `Here's where things stand as we hand this over.|이 업무를 넘기는 시점의 현황은 이렇습니다.
The checklist shows what's finished and what's still pending.|체크리스트에 완료된 일과 남은 일이 표시돼 있습니다.
Has someone on your side agreed to receive the handover?|그쪽에서 인계를 받기로 한 분이 있나요?
I can stay on for the first run if that would help.|도움이 된다면 첫 실행 때까지 함께할 수 있습니다.
The one thing to watch for is a duplicate confirmation.|특히 주의할 건 확인 메시지가 중복으로 나가는 경우입니다.
We haven't contacted the client about the delay yet.|고객에게 지연을 아직 알리지 않았습니다.
The latest working copy is in the shared folder.|최신 작업본은 공유 폴더에 있습니다.
Which decisions would you like us to finish before the handoff?|인계 전에 저희가 마무리했으면 하는 결정은 무엇인가요?
Can you walk me through how you'll handle the next request?|다음 요청을 어떻게 처리하실지 순서대로 말씀해 주실래요?
That note explains why we kept the manual check.|그 메모에 수동 점검을 유지한 이유가 담겨 있습니다.
You'll take over customer updates from this afternoon.|오늘 오후부터 고객에게 진행 상황을 알리는 일은 그쪽에서 맡으시면 됩니다.
Who should the site call if the instructions don't match what they see?|현장 상황이 지침과 다르면 현장 직원은 누구에게 전화하면 되나요?
I left an example of a completed case beside the template.|서식 옆에 완료된 사례를 하나 넣어 뒀습니다.
We still own the cases opened before the transfer date.|이관일 이전에 접수된 건은 아직 저희 담당입니다.
Could you acknowledge receipt so both teams know ownership has moved?|담당이 넘어간 것을 두 팀이 모두 알도록 인수 확인을 해 주실래요?
I'll introduce your team to the supplier before I step away.|제가 업무에서 빠지기 전에 공급업체에 그쪽 팀을 소개하겠습니다.
The screen recording covers the steps that are easy to miss.|화면 녹화에는 놓치기 쉬운 단계들이 담겨 있습니다.
Does the receiving team have access to the archive as well?|인수 팀에 보관 자료 접근 권한도 있나요?
We can close the handover once you've handled a case independently.|한 건을 독립적으로 처리하시면 인계를 마무리할 수 있습니다.
Please send any gaps you find straight back to me.|누락을 발견하시면 바로 제게 알려 주세요.`,
);

group(
  '부서 간 협업',
  '선행 작업과 의존 관계 맞추기',
  '한 팀의 작업이 다른 팀의 시작 조건일 때 순서와 차단 요인을 명확히 한다.',
  `What do you need from us before your team can start?|그쪽 팀이 시작하려면 저희에게서 무엇을 받아야 하나요?
We can draft the layout while you confirm the wording.|문구를 확인하시는 동안 저희는 배치 초안을 잡을 수 있습니다.
The only thing holding us up is approval for the artwork.|저희 진행을 막고 있는 건 디자인 시안 승인 하나뿐입니다.
Which work can run in parallel without creating rework?|다시 작업할 위험 없이 병행할 수 있는 일은 무엇인가요?
We're downstream of the warehouse count.|저희 일은 창고 재고 조사가 끝나야 진행할 수 있습니다.
By when would you need a stable version of the file?|파일이 바뀌지 않는 확정본이 언제까지 필요하신가요?
We may be on the critical path for the first delivery.|첫 배송 일정이 저희 작업에 달려 있을 수 있습니다.
If labeling slips, does packing have to stop too?|라벨 작업이 늦어지면 포장도 중단해야 하나요?
Can we send a sample now to unblock the setup?|준비 작업이 진행될 수 있게 지금 샘플을 보낼까요?
Our testing window opens as soon as the fixtures arrive.|설비가 도착하는 즉시 저희 테스트를 시작할 수 있습니다.
We shouldn't finalize the leaflet until pricing signs off.|가격 담당팀이 승인할 때까지 안내문을 확정하지 않는 편이 좋겠습니다.
Is there a task we can bring forward while we wait?|기다리는 동안 앞당겨 할 수 있는 일이 있을까요?
One late approval would push both teams into next week.|승인 하나만 늦어져도 두 팀의 일이 다음 주로 밀립니다.
I'll flag any change to the input format before you start building.|개발을 시작하시기 전에 입력 형식 변경 사항을 알려 드리겠습니다.
How much notice do you need to restart the line?|라인을 다시 가동하려면 얼마나 미리 알려 드려야 하나요?
The handover date depends on finishing the stock check.|인계일은 재고 점검 완료 시점에 달려 있습니다.
Can you mark the dependency on the shared timeline?|공유 일정표에 선행 작업과의 관계를 표시해 주실래요?
We can provide a provisional list for planning purposes.|계획 수립에 쓸 잠정 목록은 제공할 수 있습니다.
If your input changes, which of our tests need repeating?|그쪽 입력값이 바뀌면 저희는 어떤 테스트를 다시 해야 하나요?
Let's confirm the order of work with the installation team.|설치팀과 작업 순서를 확인하죠.`,
);

group(
  '부서 간 협업',
  '시차와 비동기 업무 조율하기',
  '근무 시간이 다른 팀끼리 겹치는 시간과 서면 업데이트 방식을 협의한다.',
  `Which time zone should I use in the calendar invite?|일정 초대에는 어느 시간대를 기준으로 표시할까요?
We only have an hour of overlap on weekdays.|평일에는 근무 시간이 한 시간밖에 겹치지 않습니다.
I'll leave a written update before I log off.|퇴근하기 전에 글로 진행 상황을 남겨 두겠습니다.
There's no need to reply outside your working hours.|근무 시간 밖에 답하실 필요는 없습니다.
Could we rotate the early call between the two offices?|이른 시간 통화는 두 사무실이 번갈아 맡을까요?
When you say end of day, do you mean your local time?|하루 업무 종료라고 하신 게 그쪽 현지 시각 기준인가요?
Let's save our overlap for questions that need a conversation.|근무 시간이 겹칠 때는 대화가 필요한 질문에 집중하죠.
I'll record a short walkthrough you can watch in the morning.|그쪽 오전에 보실 수 있도록 짧은 사용 설명 영상을 녹화하겠습니다.
Please put the date beside the time when sending shift notes.|교대 메모를 보낼 때는 시각 옆에 날짜도 적어 주세요.
Who's covering urgent requests while your office is closed?|그쪽 사무실이 문을 닫은 동안 긴급 요청은 누가 맡나요?
I scheduled the message for your next working day.|그쪽의 다음 근무일에 맞춰 메시지 발송을 예약했습니다.
Our clocks change next week, so the usual slot will shift.|다음 주에 저희 지역 시각이 변경돼 평소 회의 시간이 달라집니다.
Can we keep comments open through both teams' workdays?|두 팀 모두 업무 시간에 의견을 낼 수 있도록 댓글을 열어 둘까요?
By the time you read this, the first check should be complete.|이걸 읽으실 때쯤에는 첫 점검이 완료돼 있을 겁니다.
Could we leave decisions in the thread for the next shift?|다음 근무조를 위해 결정 사항을 대화 글타래에 남길까요?
I've included the local holiday in the handover schedule.|인수인계 일정에 현지 공휴일을 반영했습니다.
We don't need a live call for a simple confirmation.|간단한 확인을 위해 실시간 통화를 할 필요는 없어요.
What's a realistic turnaround across our two time zones?|두 시간대를 고려하면 답을 받기까지 어느 정도가 현실적인가요?
I'll use an absolute date so tomorrow isn't ambiguous.|내일이라는 말이 모호하지 않도록 정확한 날짜를 쓰겠습니다.
Let us know before your afternoon cutoff if the shipment misses pickup.|수거가 제때 안 되면 그쪽 오후 마감 전에 알려 주세요.`,
);

group(
  '부서 간 협업',
  '부서 간 용어와 지표 맞추기',
  '같은 단어나 지표를 팀별로 다르게 쓰고 있을 때 정의와 계산 방식을 맞춘다.',
  `Sales and support seem to mean different things by active account.|영업팀과 지원팀이 활성 계정을 서로 다른 뜻으로 쓰는 것 같아요.
Do both reports count a reopened ticket twice?|두 보고서 모두 다시 열린 접수 건을 두 번 세나요?
Let's agree on a shared definition of a qualified lead.|유효 잠재 고객의 정의를 함께 정하죠.
Our reporting week starts on Monday. What about yours?|저희 보고 주간은 월요일에 시작하는데 그쪽은 어떤가요?
Can we test the definition on a borderline case?|애매한 사례에 그 정의를 적용해 볼까요?
A household can have several accounts in our system.|저희 시스템에서는 한 가구가 계정 여러 개를 보유할 수 있습니다.
Which timestamp are you using as the start of the wait?|대기 시작 시각은 어떤 기록을 기준으로 잡으시나요?
We're including transfers that your report filters out.|그쪽 보고서에서 제외하는 이관 건을 저희는 포함하고 있습니다.
How does finance define a completed sale?|재무팀은 어느 시점에 매출이 확정된다고 정의하나요?
Let's keep the old label until the dashboard is updated.|대시보드가 갱신될 때까지 기존 명칭을 유지하죠.
Could you share the calculation behind that percentage?|그 백분율의 산식을 공유해 주실래요?
The total is per location, whereas the target is per employee.|합계는 지점 단위인데 목표치는 직원 단위입니다.
How should we classify requests that span two teams?|두 팀에 걸친 요청은 어떻게 분류할까요?
I added an example beside each term in the glossary.|용어집의 각 용어 옆에 예시를 추가했습니다.
Do we round each item or round the total at the end?|각 항목을 반올림하나요, 마지막에 합계만 반올림하나요?
We use order date for planning and invoice date for reporting.|저희는 계획에는 주문일을, 보고에는 청구서 발행일을 사용합니다.
Can both systems use the same identifier for a site?|양쪽 시스템에서 사업장에 같은 식별자를 쓸 수 있나요?
The old codes still appear in historical records.|과거 기록에는 예전 코드가 여전히 표시됩니다.
Who owns the definition when the policy changes?|정책이 바뀔 때 정의를 관리하는 담당자는 누구인가요?
Let's document the difference so users can reconcile the totals.|사용자들이 합계 차이를 설명할 수 있도록 기준 차이를 문서화하죠.`,
);

group(
  '부서 간 협업',
  '다른 팀에 리소스 요청하기',
  '다른 팀의 시간을 빌릴 때 필요한 역량과 기간을 밝히고 기존 업무와 조율한다.',
  `Could we borrow a designer for Thursday's customer session?|목요일 고객 미팅에 디자이너 한 분의 도움을 받을 수 있을까요?
We need someone familiar with the old ordering system.|기존 주문 시스템에 익숙한 분이 필요합니다.
What would your team have to postpone to help us?|저희를 도우시려면 그쪽 팀에서 어떤 일을 미뤄야 하나요?
A half-day review would be enough for the first pass.|첫 검토에는 반나절이면 충분합니다.
Can we book your specialist for a specific time slot?|전문 담당자의 시간을 특정 시간대로 예약할 수 있을까요?
I'd rather ask early than assume your team has capacity.|그쪽 팀에 여유가 있을 거라고 짐작하기보다 미리 여쭙고 싶어요.
Is the request for one person full time or several short reviews?|한 명이 전담해야 하나요, 짧은 검토를 여러 번 해 주면 되나요?
We can trade some testing time for help with the layout.|배치 작업을 도와주시면 저희가 테스트 시간을 일부 지원할 수 있습니다.
Could an adviser answer questions without joining the whole project?|자문 담당자가 프로젝트 전체에 참여하지 않고 질문에만 답해 줄 수 있을까요?
I'll send a brief so whoever joins can get up to speed quickly.|합류할 분이 빠르게 상황을 파악하도록 요약 자료를 보내겠습니다.
Please tell me if this would put your own deadline at risk.|이 일 때문에 그쪽 기한을 지키기 어려워지면 말씀해 주세요.
What level of experience does the review actually require?|검토에 실제로 어느 정도의 경력이 필요한가요?
We can split the work if no one is free for a full day.|하루 종일 시간이 나는 분이 없으면 일을 나눠도 됩니다.
I'll release the booking if the client cancels.|고객이 취소하면 잡아 둔 시간도 해제하겠습니다.
Would a written opinion take less of your team's time?|서면으로 의견을 주시는 게 그쪽 팀의 시간을 덜 쓸까요?
The request ends when the first two sites are trained.|첫 두 지점의 교육이 끝나면 지원 요청도 종료됩니다.
Could we include the extra hours in next month's plan?|추가 시간을 다음 달 계획에 반영할 수 있을까요?
I'd like to confirm with their manager before assigning them.|그분에게 일을 배정하기 전에 관리자와 확인하고 싶습니다.
We can cover the routine checks while your analyst reviews the exception.|그쪽 분석 담당자가 예외 건을 검토하는 동안 일반 점검은 저희가 맡을 수 있습니다.
Who should I speak to if that person is already booked?|그분 일정이 이미 잡혀 있다면 누구와 상의해야 하나요?`,
);

group(
  '부서 간 협업',
  '부서 사이의 문제 상향 보고하기',
  '실무자가 해결할 수 없는 차단 요인을 알맞은 책임자에게 전달하고 상황을 이어서 관리한다.',
  `We need a decision from someone who oversees both teams.|두 팀을 모두 관할하는 분의 판단이 필요합니다.
Can we take this offline with the people who can resolve it?|이건 해결 권한이 있는 분들과 회의 밖에서 따로 논의할까요?
I'm raising this now because the next delivery is at risk.|다음 배송에 차질이 생길 수 있어 지금 말씀드립니다.
Here's what we've already tried at team level.|팀 차원에서 이미 시도한 방법은 이렇습니다.
Which contact should we use if the shared line goes down?|공용 회선에 장애가 생기면 어느 담당자에게 연락해야 하나요?
I'd like your help removing a blocker, rather than taking over the case.|이 건을 넘겨받으시기보다는 걸림돌을 없애는 데 도움을 부탁드립니다.
Can you join a short call with both supervisors?|양쪽 감독자가 함께하는 짧은 통화에 참여해 주실래요?
We have a workaround until the second shift starts.|두 번째 근무조가 시작될 때까지 쓸 임시 해결책이 있습니다.
At what point should we involve the regional manager?|어느 시점에 지역 관리자를 참여시켜야 하나요?
I can provide the timeline without naming individual employees.|직원 개개인의 이름을 밝히지 않고 경과를 제공할 수 있습니다.
What's the quickest route to an after-hours decision?|근무 시간 이후에 가장 빨리 결정을 받을 방법은 무엇인가요?
I've kept the original ticket open so updates stay together.|업데이트가 한곳에 모이도록 원래 접수 건을 열어 뒀습니다.
Please keep the duty manager in the loop until service resumes.|서비스가 재개될 때까지 당직 관리자에게도 계속 상황을 알려 주세요.
We need confirmation that the issue has reached the right owner.|문제가 올바른 담당자에게 전달됐는지 확인이 필요합니다.
Could you state the impact on customers in the escalation note?|상급자에게 보내는 보고에 고객 영향을 명시해 주실래요?
The vendor has acknowledged the fault and is investigating.|공급업체가 결함을 인정했고 원인을 조사 중입니다.
If we haven't heard back by noon, I'll call the service lead.|정오까지 답이 없으면 서비스 책임자에게 전화하겠습니다.
Which updates should come from your team while we investigate?|저희가 조사하는 동안 어떤 내용은 그쪽 팀에서 알려 주셔야 하나요?
Let's agree who can declare the issue resolved.|누가 문제 해결을 공식적으로 확인할지 정하죠.
Thanks for stepping in before the delay spread to other sites.|지연이 다른 지점으로 번지기 전에 나서 주셔서 감사합니다.`,
);

group(
  '부서 간 협업',
  '공동 문서와 버전 관리하기',
  '두 부서가 같은 파일을 함께 편집할 때 권한, 버전, 수정 내역을 확인한다.',
  `Could we work from one shared copy of the proposal?|제안서 공유본 하나를 함께 편집할까요?
The link opens a read-only version on my side.|제 쪽에서는 링크가 읽기 전용 버전으로 열립니다.
Which changes still need a second pair of eyes?|어느 수정 사항에 다른 사람의 검토가 더 필요한가요?
I left a comment beside the figure that doesn't match.|맞지 않는 수치 옆에 의견을 남겼습니다.
Please use suggested edits so the owner can review the wording.|담당자가 문구를 검토할 수 있게 제안 모드로 수정해 주세요.
Can we lock the totals once finance has checked them?|재무팀 확인 후 합계가 바뀌지 않게 잠글 수 있을까요?
I've moved the old drafts into an archive folder.|이전 초안은 보관 폴더로 옮겼습니다.
Could you restore the paragraph that disappeared in the last edit?|최근 수정에서 사라진 문단을 복원해 주실래요?
The filename is similar, but the revision date is different.|파일명은 비슷하지만 수정일이 다릅니다.
I merged the feedback from both branches into the master copy.|두 지점의 의견을 기준 문서에 합쳐 뒀습니다.
Does the external reviewer need editing rights?|외부 검토자에게 편집 권한이 필요한가요?
Let's resolve comments only after the author confirms the change.|작성자가 수정을 확인한 뒤에만 댓글을 해결 처리하죠.
One tab contains sample figures for training purposes.|한 탭에는 교육용 예시 수치가 들어 있습니다.
We should export a dated copy before changing the formula.|수식을 바꾸기 전에 날짜가 표시된 사본을 내보내야 합니다.
Can you link directly to the row that needs attention?|확인이 필요한 행으로 연결되는 링크를 보내 주실래요?
I'll move the explanation into the document so it survives the chat.|채팅이 지나가도 설명을 볼 수 있도록 문서에 옮겨 두겠습니다.
Please remove the draft watermark only after final approval.|최종 승인 후에만 초안 워터마크를 지워 주세요.
Two people updated the same cell. Which value was intended?|두 분이 같은 셀을 수정했는데 어느 값이 맞나요?
Can we give new joiners access through the team group?|신규 입사자는 팀 그룹을 통해 접근 권한을 줄 수 있을까요?
I've added a change summary for people reading the new version.|새 버전을 읽는 분들을 위해 변경 요약을 추가했습니다.`,
);

group(
  '부서 간 협업',
  '타 팀 초안에 피드백 주기',
  '함께 만드는 결과물에 대해 수정이 필요한 지점과 이유를 상대 팀이 실행하기 쉽게 전한다.',
  `Would you like comments on the structure or the wording first?|구성과 문구 중 어디에 대한 의견을 먼저 드릴까요?
The opening makes the customer's problem easy to understand.|도입부에서 고객의 문제를 이해하기 쉽습니다.
I lost track of who acts next in the third step.|세 번째 단계에서 다음 차례가 누구인지 헷갈렸습니다.
Could we try a clearer heading over the exceptions?|예외 사항 위에 더 명확한 제목을 붙여 볼까요?
This sentence could be read as a promise of same-day delivery.|이 문장은 당일 배송을 약속하는 것으로 읽힐 수 있어요.
The example is stronger than the abstract explanation above it.|예시가 그 위의 추상적인 설명보다 훨씬 잘 와닿습니다.
What were you hoping the reader would do at this point?|이 부분에서 독자가 어떤 행동을 하길 바라셨나요?
I marked the essential changes separately from nice-to-haves.|꼭 필요한 변경은 있으면 좋은 개선점과 따로 표시했습니다.
Could you show the exception beside the rule it qualifies?|예외 사항을 그에 해당하는 규칙 옆에 표시해 주실래요?
I tried the instructions without help and got stuck on step four.|도움 없이 지침대로 해 보다가 네 번째 단계에서 막혔습니다.
The new draft addresses my earlier concern about ownership.|새 초안에는 제가 앞서 걱정했던 담당자 문제가 반영됐습니다.
Would moving the deadline into the first line make it easier to find?|마감일을 첫 줄로 옮기면 찾기 쉬워질까요?
I'll defer to your team on the technical terminology.|기술 용어는 그쪽 팀의 판단에 맡기겠습니다.
We may be giving the reader two different instructions here.|여기서는 독자에게 서로 다른 두 가지 지시를 하는 것 같아요.
I'd keep the diagram even if we shorten the text.|글을 줄이더라도 도식은 남겼으면 합니다.
Could we hear from a user before revising the whole section?|이 부분을 통째로 고치기 전에 사용자 의견을 들어볼까요?
I can suggest a replacement line if that helps.|도움이 된다면 대체 문장을 제안할 수 있습니다.
Which comment would be most helpful for me to expand on?|어떤 의견을 제가 더 자세히 설명하면 좋을까요?
Thanks for showing us the unfinished version while changes were still easy.|아직 수정하기 쉬울 때 미완성본을 보여 주셔서 감사합니다.
I'll check the revised instructions against the same example.|수정된 지침을 같은 예시에 다시 적용해 보겠습니다.`,
);

group(
  '부서 간 협업',
  '공동 도입과 전환 일정 맞추기',
  '여러 부서가 한 번에 바뀌는 서비스를 도입할 때 준비 상태와 알림 순서를 조율한다.',
  `Which team gives the signal to switch over?|전환 개시 신호는 어느 팀에서 주나요?
Can we stagger the rollout to avoid overwhelming support?|지원팀에 일이 몰리지 않게 단계적으로 도입할까요?
The help desk needs the new script before the announcement goes out.|공지 발송 전에 헬프데스크가 새 응대 대본을 받아야 합니다.
Let's run through the sequence as if it were launch day.|도입 당일이라고 생각하고 순서대로 연습해 보죠.
Who's checking the first live transaction after the switch?|전환 후 첫 실제 거래는 누가 확인하나요?
Our training slot overlaps with your busiest sales hour.|저희 교육 시간이 그쪽 영업이 가장 바쁜 시간과 겹칩니다.
Can both versions run side by side during the changeover?|전환하는 동안 두 버전을 나란히 운영할 수 있을까요?
The stores need printed instructions before the weekend.|매장에는 주말 전에 인쇄된 지침이 필요합니다.
I'd like a single contact per site for the first morning.|첫날 오전에는 지점마다 연락 담당자가 한 명씩 있으면 좋겠습니다.
Could we rehearse the fallback while both teams are available?|두 팀 모두 시간 될 때 비상 절차를 연습해 볼까요?
When do we stop accepting requests under the old process?|기존 절차로 요청을 받는 건 언제 중단하나요?
We should alert partners before customers see the change.|고객에게 변경 사항이 보이기 전에 협력사에 알려야 합니다.
Let's open the support channel a day ahead of the switch.|전환 하루 전에 지원 채널을 열어 두죠.
Can the smaller sites join the second wave?|소규모 지점은 두 번째 도입 그룹에 참여해도 될까요?
The service team can cover calls while the trainers are onsite.|교육 담당자들이 현장에 있는 동안 서비스팀이 전화를 받을 수 있습니다.
Where will we post the official go-ahead?|공식 진행 승인은 어디에 게시할 건가요?
How long do we keep the old forms available?|기존 양식은 언제까지 사용할 수 있게 두나요?
Please let us know as soon as the last site confirms receipt.|마지막 지점에서 수령을 확인하는 대로 알려 주세요.
We'll compare the first day's cases across all three regions.|세 지역의 첫날 접수 사례를 비교해 보겠습니다.
Once things settle, routine questions can return to the local teams.|상황이 안정되면 일반 문의는 다시 현지 팀에서 처리하면 됩니다.`,
);

group(
  '부서 간 협업',
  '협업 관계 다지고 피드백 받기',
  '부서 간 업무를 마친 뒤 기여한 사람을 인정하고 다음 협업에서 개선할 점을 묻는다.',
  `Your early warning gave us time to adjust the order.|일찍 알려 주신 덕분에 주문을 조정할 시간이 있었습니다.
What could our team do to make the next handoff easier for yours?|다음 인계 때 그쪽 팀이 더 수월하도록 저희가 무엇을 하면 좋을까요?
Let's give credit to the people who worked the late shift.|늦은 근무조에서 일한 분들의 공로도 인정하죠.
I appreciate you making room for us during a busy week.|바쁜 주간에 저희를 위해 시간을 내 주셔서 감사합니다.
Would a standing contact in each team save us some back-and-forth?|팀마다 고정 연락 담당자가 있으면 연락을 주고받는 수고가 줄어들까요?
The quick sketch you sent cleared up the misunderstanding.|보내 주신 간단한 그림 덕분에 오해가 풀렸습니다.
We underestimated the work this created for your reviewers.|이 일로 그쪽 검토자에게 생기는 부담을 저희가 과소평가했습니다.
What's one thing you'd like us to do differently next time?|다음에 저희가 다르게 했으면 하는 한 가지는 무엇인가요?
I'll make sure your contribution is visible in the project summary.|프로젝트 요약에 그쪽의 기여가 잘 드러나도록 하겠습니다.
Could we share that shortcut with the other sites?|그 간편한 방법을 다른 지점에도 알려 줘도 될까요?
We should have given you more notice before changing the layout.|배치를 변경하기 전에 더 일찍 알려 드렸어야 했습니다.
I'd value your team's perspective before we standardize this.|이걸 표준으로 정하기 전에 그쪽 팀의 의견을 듣고 싶습니다.
Thank you for flagging the issue even though it was outside your remit.|담당 범위 밖인데도 문제를 알려 주셔서 감사합니다.
Can we keep a direct line open for the next busy period?|다음 성수기에 대비해 바로 연락할 통로를 열어 둘까요?
I'll pass your feedback to the people who built the template.|서식을 만든 분들에게 피드백을 전달하겠습니다.
Was there a point when you felt out of the loop?|상황 공유에서 빠져 있다고 느낀 때가 있었나요?
Your team handled the last-minute change with real care.|막판 변경을 그쪽 팀에서 세심하게 처리해 주셨습니다.
Shall we swap notes after the next cycle and see what improved?|다음 주기가 끝나면 서로 경험을 나누고 무엇이 나아졌는지 볼까요?
Please include the warehouse crew when you share the results.|결과를 공유하실 때 창고 현장 직원들도 포함해 주세요.
I hope we can bring your team in earlier on the next project.|다음 프로젝트에는 그쪽 팀을 더 일찍 참여시킬 수 있으면 좋겠습니다.`,
);

export default groups;
