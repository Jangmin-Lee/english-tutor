# CAD-001 · Cadence 영어 스피킹 스튜디오

2026-11-29 KST. Tech Lead는 Codex다. 이 파일은 이번 앱 제작의 작업 지시, 분석, 검토, 수정 및 검증 결과를 연결하는 단일 이력이다. 20:41 이전 사건은 담당자 인계와 실행 결과에서 회고 정리했다.

## 목적과 완료 조건

한국어 학습자가 회의·면접·비즈니스·일상에서 자기 목소리로 답하고, 실제로 말한 내용에 이어지는 영어 질문을 받는다. 원문과 녹음을 비교하면서 발음을 연습하고 표현을 저장해 다음 날에도 복습한다. 자신의 Mac에서 앱을 열어 키 없이 연습을 시작할 수 있어야 한다. 개인 OpenAI API 키를 연결하면 Whisper 전사와 AI 대화가 활성화된다.

사용자는 중간에 Claude Code Fable 5.2의 디자인 주도와 Codex의 PM·기술 검토 역할, 그리고 작업별 단일 이력을 추가 요청했다. 모델 호출 전에 구현된 부분의 작성자를 소급 변경하지 않는다.

## 세부 작업 및 인수 조건

| ID  | 담당                                             | 지시와 이유                                                      | 산출물 / 확인 방법                                                     |
| --- | ------------------------------------------------ | ---------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 01  | Codex research                                   | 유사 앱에서 학습 행동을 조사하고 전사의 한계를 확인              | 공식 자료, 사용자 흐름 결정                                            |
| 02  | Codex backend                                    | 메인 프로세스 안에서 전사·대화·키 보관, 렌더러 통신 제한         | electron/, tests/coach.test.cjs, 모의 API 검사                         |
| 03  | Codex practice                                   | 녹음·따라 말하기·단어별 재생·음높이 분석·오류 복구               | renderer/practice._, audio-_, 합성 음성과 WAV 검사                     |
| 04  | Codex research                                   | 여섯 상황의 대화와 18개 예문 및 강세 팁, 노트와 기록             | renderer/scenarios.js, review.\*, 복습·기록 재진입                     |
| 05  | Claude Code Fable 5.2에 디자인 배정 / Codex 검토 | 첫 실행에서 연습 시작을 찾고 같은 시각 언어로 탐색·복습·설정     | renderer/design.js, app.css, 실제 화면과 브리프 대조                   |
| 06  | Codex Lead                                       | 홈, 설정, 녹음 연습, 복습, 학습 기록을 통합                      | renderer/app.js, 실제 탐색 및 재실행 검증                              |
| 07  | Codex practice                                   | 원음을 직접 들은 AI가 한 구간에 대해 구체적인 재시도 연습을 제시 | electron/pronunciation.cjs, 음성 전송은 사용자가 선택                  |
| 08  | Codex backend + Lead                             | 이 Mac에서 더블클릭 가능한 앱을 제공                             | scripts/package-mac.cjs, dist/mac-arm64/Cadence.app, 서명 및 실행 확인 |
| 09  | Codex Lead                                       | 협업 지침·기록·실행 안내 및 전체 검증                            | Agent.MD, 이 파일, README.md 및 최종 빌드                              |

## 작업 이력

- **01 / FINDING.** [Speak Live Roleplays](https://www.speak.com/blog/live-roleplays)는 역할극 목표와 대화 힌트를 제공한다. [ELSA](https://elsaspeak.com/en/ai/)는 음성 역할극과 피드백을 연결한다. 상황별 대화 목표, 말한 뒤 교정, 표현 저장을 우선 구현하기로 했다.
- **01 → 02·03 / DECISION.** [Whisper 전사 가이드](https://developers.openai.com/api/docs/guides/speech-to-text)의 단어 시간 정보로 구간을 다시 들을 수 있다. 전사와 목표 문장의 차이를 발음 오류로 단정할 수 없어 원음의 높낮이 분석과 듣기 비교를 별도로 설계했다.
- **02 / HANDOFF.** 기본 whisper-1, 텍스트 코치 gpt-5.4-mini. 환경 변수나 Electron safeStorage에 보관한 키를 사용한다. 입력·출력과 네트워크 예외를 검증했다. 모의 API 검사 6건 통과. 실제 계정의 모델 응답은 확인 전이다.
- **03 / HANDOFF.** 녹음·파일·텍스트 입력, 구간별 청취, 실제 녹음과 기준 예문 비교, 0.5초 이상 쉼 및 음높이 추정을 추가했다. 담당자가 합성 마이크와 임시 Chrome 프로필로 실패 후 재시도 시 중복 전사를 막는 동작을 확인했다.
- **04 / HANDOFF.** 회의·면접·카페·고객 제안·협상·첫인사 6개, 표현 18개, 예문·뜻·강세 팁을 연결했다. 표현 카드는 뜻 숨기기, 예시 듣기, 앞뒤 이동을 지원하고 학습 기록은 과거 대화를 펼쳐 다시 연습할 수 있다.
- **05 / ASSETS.** 내장 ImageGen으로 dark teal 배경의 오른쪽 빈티지 스튜디오 마이크와 민트 음파, 화이트보드 회의·면접·카페 주문의 자연광 편집 사진을 생성했다. 최종 자산은 renderer/assets/studio.jpg, meeting.jpg, interview.jpg, cafe.jpg다.
- **05 / ASSIGN.** Claude Code 2.1.332와 공식 모델 ID claude-fable-5-2를 확인했다. 분리한 임시 작업 폴더의 브리프로 네 개의 디자인 템플릿과 CSS를 배정했다. 실제 모델 결과와 반영 파일은 반환 후 검토한다. 앱 프로필과 API 키를 전달하지 않았다.
- **06 / IMPLEMENT.** Lead가 로컬 상태 저장, 주간 연습 목표, 노트·기록·설정·시나리오 이벤트를 연결했다. API 키는 환경 변수 또는 메인 프로세스 보관소를 사용한다. 실제 도달·저장 여부는 화면 검토에서 검사한다.
- **07 / REVIEW → ASSIGN.** 음높이 차트만으로 특정 단어의 발음을 교정하기 어렵다. 기준 문장 따라 말하기에만 명시적인 추가 원음 전송을 제공하고, 구간·관찰·다시 말하기 연습을 돌려주도록 요청했다. 판별이 어렵거나 잘 들린 경우 억지로 오류를 만들지 않게 했다.
- **07 / HANDOFF.** gpt-audio-1.5에 16 kHz mono WAV와 목표 문장을 보내는 별도 요청을 연결했다. 입력·출력 형식 및 오류는 모의 API로 검증했다.
- **08 / HANDOFF (예비).** 담당자가 Apple Silicon 임시 번들에서 ad-hoc 서명, 앱 ID, 프리로드 브리지, 합성 마이크 입력을 검증했다. 최종 UI를 포함해 패키징하고 다시 실행할 예정이다.
- **09 / SETUP.** Blume에서 현재 폴더가 미등록 상태임을 확인했다. 프로젝트 생성 쓰기는 도구의 승인 정책으로 거절되었다. 외부 전달 기록은 생성하지 않고 이 파일에 작업을 기록했다.
- **20:43 / 05 / FINDING.** 시스템 로그인 컨텍스트에서 Claude Code 인증을 확인했다. Fable을 지정한 작업이 design.js를 작성하기 시작했다. 생성 폴더에서 먼저 이벤트 계약과 동적 값 이스케이프를 검토했다.
- **20:44 / 03·07 / REVIEW → ASSIGN.** 가이드 모드에서 녹음을 시작한 뒤 비동기로 키 상태가 바뀌면 녹음 전송 여부가 달라질 수 있었다. 녹음·파일·텍스트 입력을 시작한 시점의 모드를 고정하고, 가이드 발화를 이후 AI 대화의 이전 기록에서 배제하도록 지시했다. 설정을 저장하면 현재 세션에도 자동 재생 선택이 반영되고, 기록에서 지난 발음 피드백까지 읽을 수 있도록 수정 요청했다.
- **20:44 / 06 / IMPLEMENT.** 설정에 OpenAI 키 발급 페이지를 여는 동작을 추가했다. 외부 URL은 메인 프로세스의 고정된 공식 주소 하나만 사용한다.
- **20:45 / 02 / REVIEW.** 공식 API 문서에서 gpt-transcribe의 언어 힌트가 languages[]임을 확인했다. Whisper에는 language를 유지하고 대체 모델 요청에는 해당 배열 필드를 사용하도록 수정했다. 회귀 검사에서 두 필드를 각각 검증한다.
- **20:45 / 05 / ASSIGN.** 탐색 화면에서 여러 주제가 같은 사진을 공유하는 문제를 발견했다. 제안 발표·협상·첫인사용 장면을 별도 생성해 서로 구분하도록 시각 자산 작업을 배정했다.
- **20:45 / 06·08 / ASSIGN.** 검증 담당에게 빈 프로필에서 첫 학습→설정→북마크→대화→노트·기록→재시작과 작은 화면의 탐색을 검사하도록 요청했다. 패키징 담당은 최종 소스와 번들의 일치를 확인한다.
- **20:45 / 05 / HANDOFF.** CLI가 실제 응답 모델 claude-fable-5-2, 성공 종료를 보고했다. Claude가 shellView, homeView, exploreView, heading 및 CSS를 작성했다. Lead가 템플릿의 이벤트·동적 콘텐츠 처리와 지역 자산 참조를 확인하고 renderer/design.js 및 renderer/app.css에 반영했다.
- **20:46 / 05 / REVIEW → ASSIGN.** 실제 1440×900 첫 화면에는 본문 전체를 두르는 포커스 테두리가 생겼고, 카드 제목이 첫 화면 아래로 밀렸다. 격리 프로필의 데스크톱·중간 폭·연습 화면 캡처와 함께 Fable에 수정 지시를 보냈다. 포커스는 조작 버튼에 유지하고, 히어로 및 이미지 비율과 작은 창에서의 여백을 조정하도록 했다.
- **20:46 / 03·07 / HANDOFF.** 담당자가 가이드 시작 후 키 연결, 파일 선택·타이핑 도중 모드 변경, API 키 삭제 후 재시도, 세션 내 재생 설정 변경을 모의 브리지와 Chrome으로 검증했다. 따라 말하기만 한 기록의 원문·관찰·재시도 연습을 표시하도록 수정했다.
- **20:46 / 06 / VERIFY.** 별도 Electron 프로필로 33개 확인 항목 통과. 키보드로 뜻 공개, 설정 대화상자 Esc·포커스, 합성 마이크 녹음, 가이드 대화와 기록, 새로고침 후 노트 복원 포함. 1440·900·390px에서 가로 넘침이 없었다. 발견한 본문 포커스 테두리는 05 수정 대상으로 남겼다.
- **21:01 / 05 / HANDOFF.** ImageGen 내장 도구로 제안 발표, 계약 문서 검토, 녹음이 우거진 주거지에서 첫인사를 나누는 장면을 생성했다. renderer/assets/pitch.jpg, negotiation.jpg, introductions.jpg를 각 시나리오에 연결했다.
- **21:01 / 06 / ASSIGN.** 실제 메인·프리로드·녹음 경로와 모의 OpenAI 경계를 한 번에 통과하는 회귀 검사를 저장소에 남기도록 요청했다. 실제 개인 키나 마이크 없이 재실행 가능해야 한다.
- **21:02 / 06 / REVIEW.** 홈 추천이 처음 두 시나리오 사이만 오갈 수 있는 선택 로직을 수정했다. 아직 연습하지 않은 상황을 먼저 추천하고, 모두 경험한 뒤에는 가장 오래전에 연습한 상황을 다시 고른다.
- **21:05 / 02·03·06·07 / VERIFY.** Lead가 npm test(14개)와 npm run test:studio를 실행해 통과를 확인했다. 저장소의 통합 검사는 실제 Electron 메인·프리로드와 합성 마이크를 거치며 원격 API만 고정 응답으로 교체한다. 두 번째 질문의 대화 문맥, 단어 시각을 포함한 전사 요청, 클릭 전 추가 음성 평가 0회, 클릭 후 WAV 1회, 학습 기록과 가이드 모드 복귀를 확인한다.
- **21:06 / 05 / HANDOFF → REVIEW.** 두 번째 Claude 결과의 실제 모델은 claude-fable-5-2였다. 실제 화면 세 장을 바탕으로 본문 포커스 처리, 설정의 hidden 속성, 900px 폭의 탐색 영역, 히어로와 카드 비율, 대화 및 노트 화면의 색과 여백을 수정했다. Lead가 세 CSS 파일의 차이와 통합 후 해시를 확인했다. 기능과 키 처리 코드에는 디자인 에이전트 권한을 부여하지 않았다.
- **21:06 / 09 / HANDOFF.** Agent.MD를 단일 원본으로 두고 Codex의 AGENTS.md 및 Claude Code의 CLAUDE.md 진입점을 연결했다. 다음 작업은 해당 작업의 이력 한 파일에 지시부터 수정·완료까지 이어 기록한다.
- **21:06 / 05·06 / VERIFY.** 수정 후 새 Electron 프로필에서 38개 점검 모두 통과. 1440×900에서 히어로 높이 284px, 카드 제목·시간·난이도는 첫 화면에 보였다. 본문 테두리는 사라지고 키보드로 조작한 버튼에는 포커스가 표시됐다. 저장한 키가 없는 경우 키 삭제 버튼이 숨겨졌다. Lead가 1440px 및 900px 캡처를 직접 확인했다. [최종 홈 화면](evidence/CAD-001-home.jpg)

<details><summary>최종 화면 검사 38개 · 격리 프로필 / 합성 마이크</summary>

- [x] secure studio origin
- [x] no-key Electron bridge
- [x] home loads and active
- [x] home-1440 horizontal bounds
- [x] hero height between 270–290px
- [x] no focus border around main content
- [x] all three titles and metadata are visible in first desktop screen
- [x] home image sources loaded
- [x] home-900 horizontal bounds
- [x] home-390 horizontal bounds
- [x] six explorer scenarios
- [x] interview filter removes unrelated cards
- [x] bookmark persisted
- [x] saved filter
- [x] remove-key control is fully hidden without a key
- [x] settings focus is constrained to modal
- [x] Escape dismisses settings
- [x] weekly goal saved
- [x] notebook English flashcard
- [x] keyboard-focused real button retains visible outline
- [x] keyboard reveals Korean meaning
- [x] notebook-390 horizontal bounds
- [x] guide mode
- [x] recorder permission (synthetic Chromium microphone)
- [x] example cue for shadowing
- [x] start microphone in page
- [x] recorded shadow analysis
- [x] typed turn appears
- [x] guide replies in role
- [x] practice-900 horizontal bounds
- [x] practice-390 horizontal bounds
- [x] session summary
- [x] saved transcript and turns
- [x] history-1440 horizontal bounds
- [x] history-390 horizontal bounds
- [x] retry opens same scenario
- [x] reload persistence for sessions/bookmarks/notebook/goal
- [x] history rereads after reload

</details>

## 인수 결과

- **21:07 / 08 / VERIFY.** 패키징 담당이 소스에서 Apple Silicon 번들을 새로 만들고, 최종 앱의 23개 런타임 파일과 소스가 바이트 단위로 일치함을 확인했다. Lead도 앱 서명, 마이크 용도 설명, 변경된 코드·CSS·사진의 번들 내용을 대조했다.
- **08 / 실제 패키지 경로.** [Cadence.app](../dist/mac-arm64/Cadence.app). 로컬 ad-hoc 서명, 앱 ID studio.cadence.speaking. 외부 DNS를 차단한 빈 프로필에서 앱을 열고 합성 마이크로 주간 미팅에 답한 뒤, 텍스트 대화·표현 저장·세션 완료를 실행했다. 프로세스를 종료하고 다시 열어 노트 및 기록 복원을 확인했다.
- **09 / ACCEPT.** Lead가 시나리오 6개, 표현·예문 18개, 선택형 원음 평가, 로컬 가이드, 지속 저장, 신규 사용자 안내, 협업 원본과 작업 이력, 서명된 Mac 앱을 확인했다. 사용자의 사용 승인이나 배포 승인을 대신 기록하지 않았다.
- **미검증 범위.** 유료 OpenAI 키가 제공되지 않아 실제 계정의 전사 품질·모델 응답·요금 및 사용자의 물리 마이크·스피커 품질은 확인하지 않았다. 전사·대화·원음 코칭 요청 규격은 모의 HTTP 경계로 검증했다. 로컬 사용을 위한 Apple Silicon 번들이며 배포용 Developer ID 공증은 수행하지 않았다.
