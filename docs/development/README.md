# Cadence 개발 안내

[Mac 앱 설치](../../README.md) · [사용 가이드](../guide/README.md)

## 소스에서 실행

Node.js 24와 npm이 설치된 Mac에서 저장소를 복제하고 다음 명령을 실행하세요. `npm ci`는 잠금 파일에 고정된 Electron과 빌드 도구를 설치합니다.

```sh
git clone https://github.com/Jangmin-Lee/english-tutor.git
cd english-tutor
npm ci
npm start
```

Cadence 창이 열리면 API 키 없이 가이드 모드로 연습할 수 있습니다. 실행을 마치려면 ⌘Q를 누르세요.

## 테스트

저장소 루트에서 포맷과 단위 테스트를 실행합니다.

```sh
npm run format:check
npm test
```

화면 검사는 Electron 창을 열 수 있는 환경에서 실행하세요. CI는 macOS에서 아래 명령을 실행합니다. AI 응답에는 합성 자료를 사용합니다.

| 명령                        | 확인하는 흐름                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npm run test:studio`       | 임시 프로필과 합성 마이크로 녹음, 전사 요청, 대화 문맥, 선택형 발음 코칭, 기록 저장                          |
| `npm run test:workplace`    | 업무 훈련실의 활동과 복습                                                                                    |
| `npm run test:rephrase`     | 업무 표현 검색과 바꿔 말하기 연습                                                                            |
| `npm run test:interview`    | 이력서·채용공고를 바탕으로 한 모의면접                                                                       |
| `npm run test:experience`   | MBA·PM·FDE 독립 작문, 피드백, 다음 날짜 조건 변경, 앱에서 초안과 결과 다시 열기                              |
| `npm run test:daily-review` | 일일 확인·예약 설정·결과 열기·수업 품질 검토와 복원                                                          |
| `npm run test:streak`       | 여러 날 연습 후 축하, 하루 한 번 집계, 기존 기록 복원, 작은 창 표시                                          |
| `npm run test:beginner`     | 입문 홈의 예문 듣기·단어 바꾸기, 마이크·텍스트 답변, 이튿날 복습과 재실행                                    |
| `npm run test:adaptive`     | 두 번의 Electron 실행에 걸친 자유대화 기억 복원·정리, 제작 예산 중지·재개, 생성한 수업에서 새 학습 근거 수집 |
| `npm run test:meeting`      | 회의 Speaking·Writing 연습과 채점 리뷰                                                                       |

## 모델과 환경 변수

| 환경 변수                    | 기본 동작                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| `OPENAI_API_KEY`             | 설정하면 앱에 저장한 키보다 우선합니다. 미설정 시 앱 설정에 저장한 키를 사용합니다. |
| `OPENAI_TRANSCRIPTION_MODEL` | `whisper-1`로 녹음을 전사합니다. `gpt-transcribe`로 교체할 수 있습니다.             |
| `OPENAI_CHAT_MODEL`          | `gpt-5.4-mini`로 대화와 표현·문법 피드백을 생성합니다.                              |
| `OPENAI_PRONUNCIATION_MODEL` | `gpt-audio-1.5`로 선택한 녹음의 발음 코칭과 Speaking 원음 채점을 수행합니다.        |

OpenAI가 공지한 `whisper-1` 종료 예정일은 2027년 2월 26일입니다. 개발 실행 중 전사 모델을 변경하려면 `OPENAI_TRANSCRIPTION_MODEL=gpt-transcribe npm start`를 사용하세요. 단어 구간 재생은 전사 모델이 단어 시간을 제공할 때 활성화됩니다. [OpenAI 모델 종료 일정](https://developers.openai.com/api/docs/deprecations)

## 커밋 검사와 GitHub Releases

`npm ci`를 마쳤으면 pre-commit을 설치한 뒤 Git 훅을 연결합니다. [pre-commit 설치 안내](https://pre-commit.com/#installation)

```sh
pre-commit install
```

커밋할 파일의 포맷이 달라지면 훅이 파일을 고칩니다. 변경 내용을 확인해 다시 스테이징하고 커밋하세요. 푸시할 때는 저장소 전체의 포맷을 검사합니다.

macOS에서 `npm run package:mac`을 실행하면 현재 Mac의 아키텍처에 맞는 `Cadence.app` 번들을 `dist/<버전>/` 아래에 생성합니다. 패키징 스크립트는 로컬 서명(ad hoc)을 적용합니다. 배포본은 Apple Developer ID 서명과 공증을 받지 않았습니다.

Apple Silicon Mac에서 릴리스와 같은 ZIP을 만들고 압축에서 꺼낸 앱의 실행까지 확인하려면 다음 순서로 실행하세요.

```sh
npm run package:mac
npm run archive:mac
npm run test:bundle
```

PR에서는 Linux 포맷·단위 검사, macOS Electron 화면 검사, Apple Silicon 패키지 검사가 모두 통과해야 병합할 수 있습니다. `main`에 병합하면 CI가 검증한 ZIP과 SHA-256 체크섬을 GitHub Releases에 게시합니다. [CI 설정](../../.github/workflows/ci.yml) · [Apple Silicon ZIP](https://github.com/Jangmin-Lee/english-tutor/releases/latest/download/Cadence-mac-arm64.zip) · [SHA-256](https://github.com/Jangmin-Lee/english-tutor/releases/latest/download/Cadence-mac-arm64.zip.sha256) · [자동화 작업 이력](../../history/CAD-007-github-release.md)

## 프로젝트 기록

역할 분담 및 인수인계는 프로젝트 협업 규약에 있습니다. 각 작업의 지시·분석·검증은 하나의 이력 파일에서 이어 기록합니다. [협업 규약](../../Agent.MD) · [기본 스튜디오](../../history/CAD-001-speaking-studio.md) · [맞춤 학습·자유대화](../../history/CAD-002-adaptive-learning.md) · [튜터 목소리](../../history/CAD-003-tutor-voice.md) · [회의 즉석 설명](../../history/CAD-004-meeting-brief.md) · [Speaking·Writing 채점 리뷰](../../history/CAD-005-skills-review.md)

흑백 인터페이스에는 Claude Code에서 Hallmark, frontend-design, design-critique를 사용했습니다. [모노톤 디자인과 검증 이력](../../history/CAD-014-monochrome-studio.md) · [기존 화면 평가와 스킬 출처](../../history/CAD-008-learning-journey.md)
