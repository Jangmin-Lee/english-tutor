# CAD-006-08 · 숫자·날짜·시간 정확히 전달하기

2026-11-29 22:23 KST 착수·배정. [상위 이력](CAD-006-workplace-curriculum.md)

**사용자 행동과 인수 기준** 금액, 일정 또는 회의 시간을 듣고 업무용 숫자 표기로 옮긴다.

**연구 및 참고 프로그램** British Council의 예약 듣기 수업은 인원 변경과 시간 변경을 구별해 숫자를 확인하게 한다. 이를 회의 시각·금액·날짜의 영어 전달에 응용했다. 수치 정규화와 비교는 이 앱의 설계다. [공식 수업](https://learnenglish.britishcouncil.org/free-resources/listening/a1/booking-table)

**심의 및 Lead 결정** 원 후보였던 문맥 빈칸은 07과 겹친다는 Claude의 반론이 타당했다. Claude가 제안한 숫자·날짜·시간의 청취 및 변환으로 교체했다. 형식이 달라도 같은 값이면 인정하도록 했다.

**ASSIGN** Claude Code Fable 5.2, xhigh. renderer/workplace-recall.js의 활동 precision, 공통 화면은 renderer/workplace.js 담당. 격리된 사본에서 구현하며 입력·검토·다시 열기를 검증 담당에게 인계한다.

22:54 KST. 자동 생성 1,000세트의 10,666개 기준 표기가 각 채점기를 통과했다. 독립 점검에서 2027년 2월 29일과 달러의 1센트보다 작은 차이가 정상 값으로 처리되는 반례를 찾았다. 명시된 연도의 윤년 규칙과 단위 변환 후 최소 화폐 단위까지 확인하도록 수정 지시했다.
