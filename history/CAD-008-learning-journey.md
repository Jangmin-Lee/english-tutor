# CAD-008 · 홈부터 다음 학습까지의 동선

2026-11-29 22:43 KST 착수. 사용자는 사람이 실제로 쓸 때 자연스러운 디자인 흐름과, 적절한 외부 디자인 스킬을 Claude에 설치해 활용하는 작업을 요청했다.

| 작업             | 담당 및 소유                       | 인수 기준                                                                                                |
| ---------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 스킬 조사와 설치 | Lead, 프로젝트 범위 .claude/skills | 공식 출처·고정 커밋·라이선스 확인, 설치 후 실제 세션에서 스킬 사용                                       |
| 디자인 재구성    | Claude Fable 5.2 xhigh             | 홈에서 시작/계속하기, 목적별 학습 선택, 제출 후 다음 연습. 기존 자유대화·Speaking·Writing·기록 접근 보존 |
| 사용자 동선 검토 | Lead와 독립 QA                     | 첫 방문과 재방문, 기록 기반 다음 행동, 좁은 화면과 키보드, 실제 패키지 화면 확인                         |

22:44 KST. 실제 공개 카탈로그와 공식 저장소의 내용을 비교했다. Anthropic frontend-design은 시각적 우선순위와 제품에 맞는 표현, design-critique는 첫인상·과업 동선·접근성을 다룬다. 두 텍스트 스킬과 각각의 라이선스를 프로젝트의 .claude/skills에 고정 원본으로 설치했다. Fable 5.2 xhigh 세션의 init 목록에서 두 스킬을 확인했다. 디자인 담당은 합성 화면 세 장을 바탕으로 journey.js/css를 소유한다. 기존 화면·저장 담당의 인계 이후 별도 Claude 통합 담당이 app.js, design.js, workplace.js, index.html에서 실제 라우팅을 연결한다. 첫 방문은 시작, 중단 후 복귀는 초안, 제출 다음은 연관 활동이 보이는지 독립 검증한다.

[frontend-design 원본](https://github.com/anthropics/skills/tree/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/frontend-design) · [design-critique 원본](https://github.com/anthropics/knowledge-work-plugins/tree/5e504ae11498f2b8daa30d86b7dab97b2ecd8092/design/skills/design-critique)

22:46 KST 실제 Fable 세션에서 Skill 도구의 design-critique·frontend-design 호출을 모두 확인했다. 독립 시각 검토에서 10개가 같은 비중으로 먼저 보이는 진입 화면과, 긴 회의록 리뷰에서 다음 행동이 화면 아래로 밀리는 점이 발견됐다. 홈은 하나의 시작/계속하기, 상세 리뷰는 재작성 등 구체적 후속 행동을 우선하도록 검토한다.
