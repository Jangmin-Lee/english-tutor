# CAD-006-04 · 회의 듣고 액션 정리

2026-11-29 22:23 KST 착수·배정. [상위 이력](CAD-006-workplace-curriculum.md)

**사용자 행동과 인수 기준** 회의에서 결정 사항, 담당자, 기한을 식별해 후속 작업을 남긴다.

**연구 및 참고 프로그램** British Council의 프로젝트 회의 듣기처럼 역할과 제약이 드러나는 대화를 들려주고 세 가지 정보를 회수하도록 설계했다. [출처 1](https://learnenglish.britishcouncil.org/free-resources/listening/c1/project-management-meeting)

**심의 및 Lead 결정** 소리를 듣기 어려운 사용자와 답의 여러 표기 가능성이 쟁점이었다. 대본을 열 수 있게 하고 세 항목을 따로 비교하며 사용 방식을 기록한다.

**ASSIGN** Claude Code Fable 5.2, xhigh. renderer/workplace-meetings.js의 활동 minutes, 공통 화면은 renderer/workplace.js 담당. 격리된 사본에서 구현하며 입력·검토·다시 열기를 검증 담당에게 인계한다.

**22:46 KST 중간 인계·검토** 대본을 펼친 사실이 기록에 남고 제출 뒤 결정·담당·기한을 항목별로 비교할 수 있음을 Electron에서 확인했다. 최종 통합 패키지 검사는 별도로 진행한다.

**23:02 KST 기능 인수** 음성 재생 요청과 접근 가능한 대본, 결정·담당·기한 비교, 대본 사용 표시, 회의록에서 후속 이메일 이동을 확인했다. CAD-006/008 통합 소스에서 실제 Electron 화면, 임시 프로필, 외부 호출 없는 테스트로 확인했다.

**최종 검토** 1.4.1 패키지의 이 활동을 실제 화면에서 완료하고 결과를 다시 열었다. 공통 빌드 증거와 검증 환경은 [배포본 수락 기록](CAD-006-workplace-curriculum.md)에 있다.
