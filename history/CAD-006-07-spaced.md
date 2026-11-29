# CAD-006-07 · 내 표현 간격 복습

2026-11-29 22:23 KST 착수·배정. [상위 이력](CAD-006-workplace-curriculum.md)

**사용자 행동과 인수 기준** 저장한 표현을 스스로 인출하고 난이도에 따라 다음 복습일을 정한다.

**연구 및 참고 프로그램** Busuu의 어휘 복습과 Karpicke·Roediger의 반복 인출 연구를 참조했다. 노출 직후 인지와 지연 후 인출을 구별한다. 앱의 간격 자체가 실험적으로 최적화됐다는 뜻은 아니다. [출처 1](https://doi.org/10.1126/science.1152408) · [출처 2](https://help.busuu.com/hc/en-us/articles/16911730266513-What-is-Vocabulary-Review)

**심의 및 Lead 결정** 단어 빈칸과 인출 카드를 따로 운영하면 같은 표현에 복습 일정이 두 개 생긴다. Claude의 통합 의견을 수용했다. 예문이 부실한 개인 노트 항목에는 한국어 단서와 자기 평가를 사용한다.

**ASSIGN** Claude Code Fable 5.2, xhigh. renderer/workplace-recall.js의 활동 spaced, 공통 화면은 renderer/workplace.js 담당. 격리된 사본에서 구현하며 입력·검토·다시 열기를 검증 담당에게 인계한다.

22:54 KST 검증 담당이 개인 노트/예시 표현의 일정을 분리하고 정답을 숨긴 채 회상·자기 평가하는 동작을 Electron에서 확인했다. 저장 할당량 부족 시 하위 모듈이 실패 반환을 무시해 미래 복습일을 표시하는 재현 사례를 Lead가 채택했다. 저장 성공 후에만 일정을 표시하고 다음 카드로 넘어가도록 수정 지시했다.
