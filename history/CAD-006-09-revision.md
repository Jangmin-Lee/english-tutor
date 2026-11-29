# CAD-006-09 · 피드백으로 초안 고쳐 쓰기

2026-11-29 22:23 KST 착수·배정. [상위 이력](CAD-006-workplace-curriculum.md)

**사용자 행동과 인수 기준** 예전 답안의 개선 목표 한 가지를 골라 직접 고쳐 쓰고 전후를 비교한다.

**연구 및 참고 프로그램** Cambridge Write & Improve의 버전별 재작성 구조를 참고했다. Truscott·Hsu 연구에서 같은 글의 교정과 다른 글에 대한 전이는 구별됐다. [출처 1](https://help.writeandimprove.com/en/articles/1104439-how-can-write-improve-help-me-improve-my-english-writing) · [출처 2](https://doi.org/10.1016/j.jslw.2008.05.003)

**심의 및 Lead 결정** 새 글 쓰기와 구별하려면 저장된 원문과 특정 피드백이 필요하다는 Claude의 반론을 수용했다. 원문을 보존하고 수정 목표와 전후를 보여준다. 첫 사용자에게는 표시된 예제를 제공한다.

**ASSIGN** Claude Code Fable 5.2, xhigh. renderer/workplace-studio.js의 활동 revision, 공통 화면은 renderer/workplace.js 담당. 격리된 사본에서 구현하며 입력·검토·다시 열기를 검증 담당에게 인계한다.

22:48 KST 중간 검토와 반려. 두 독립 검토에서 이메일 초안의 내용은 가져오지만 완료된 수정본에 원본 레코드 ID가 전달되지 않아 양방향 원문 링크가 사라지는 현상을 확인했다. 정확한 원본 ID를 유지하고, 입력 가능 길이와 실제 보관 가능 길이를 맞추도록 Claude에 지시했다.

**23:02 KST 기능 인수** 자가 피드백을 반영한 전후 답안과 원본 링크를 저장했다. 5개 중 가장 오래된 이메일도 정확히 선택했고 기존 수정 초안·원문·역링크와 4,000자 상한을 재확인했다. CAD-006/008 통합 소스에서 실제 Electron 화면, 임시 프로필, 외부 호출 없는 테스트로 확인했다.

**최종 검토** 1.4.1 패키지의 이 활동을 실제 화면에서 완료하고 결과를 다시 열었다. 공통 빌드 증거와 검증 환경은 [배포본 수락 기록](CAD-006-workplace-curriculum.md)에 있다.
