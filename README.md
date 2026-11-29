# Cadence · 영어 스피킹 스튜디오

[![main 브랜치 CI 상태](https://github.com/Jangmin-Lee/english-tutor/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Jangmin-Lee/english-tutor/actions/workflows/ci.yml?query=branch%3Amain) [![최신 macOS 릴리스](https://img.shields.io/github/v/release/Jangmin-Lee/english-tutor?sort=date&label=release&color=10786d)](https://github.com/Jangmin-Lee/english-tutor/releases/latest) [![프로젝트의 Electron 버전](https://img.shields.io/github/package-json/dependency-version/Jangmin-Lee/english-tutor/dev/electron?label=Electron&logo=electron&color=276267)](package.json)

회의에서 진행 상황을 영어로 설명하고, 내가 한 답을 다시 들으며 다음에 쓸 표현을 익히는 Mac 앱입니다. 면접과 일상 대화도 연습할 수 있습니다. API 키 없이 첫 연습을 시작하고, 키를 연결하면 내 답에 맞춘 영어 후속 질문과 한국어 피드백을 받습니다.

**[Mac용 다운로드 (Apple Silicon)](https://github.com/Jangmin-Lee/english-tutor/releases/latest/download/Cadence-mac-arm64.zip)** · [첫 연습 시작하기](#이-mac에서-시작하기) · [소스에서 실행](#소스에서-실행)

## 사용 언어

[![사용 언어별 코드 비율과 백분율. 누르면 언어별 바이트와 비율을 표로 볼 수 있습니다.](https://raw.githubusercontent.com/Jangmin-Lee/english-tutor/readme-languages/language-mix.svg)](https://github.com/Jangmin-Lee/english-tutor/blob/readme-languages/README.md)

GitHub Linguist가 `main`에 반영된 커밋의 코드 바이트를 집계하면 막대와 백분율이 함께 갱신됩니다. [언어별 수치 보기](https://github.com/Jangmin-Lee/english-tutor/blob/readme-languages/README.md)

![Cadence 홈. 인수인계 브리핑을 바로 시작하거나 주간 팀 미팅, 영어 면접, 카페 주문 시나리오를 고를 수 있습니다.](history/evidence/CAD-008-home.jpg)

## 이 Mac에서 시작하기

1. [GitHub Releases](https://github.com/Jangmin-Lee/english-tutor/releases/latest)에서 Apple Silicon용 ZIP을 내려받아 압축을 풀고 Cadence.app을 엽니다. 이전 버전에서 연습 중이면 먼저 연습을 마치고 ⌘Q로 종료하세요. 새 Apple Silicon 번들은 같은 기기의 기존 노트·학습 기록과 저장된 키를 사용합니다.
2. **시나리오**에서 상황을 선택합니다. 키 없이 시작하는 가이드 모드에서는 준비된 질문을 듣고 답하거나 표현 옆의 **따라 말하기**를 누를 수 있습니다.
3. 내 답변에 맞는 AI 대화를 원하면 **설정 → OpenAI API 키**에 개인 키를 저장합니다. 마이크를 사용할 때 macOS의 권한 요청을 허용합니다. 녹음 파일 선택과 텍스트 답변도 지원합니다. [OpenAI API 키 관리](https://platform.openai.com/api-keys)
4. **말하기 시작 → 녹음 마치기**를 누릅니다. AI 모드는 Whisper로 음성을 전사한 뒤 내 답변과 이전 대화를 바탕으로 영어 후속 질문과 한국어 표현 피드백을 보여 줍니다.
5. 표현을 저장하면 **표현 노트**에서 발음을 듣고 뜻을 가렸다가 확인할 수 있습니다. **연습 마치기**를 누르면 **연습 기록**에서 대화와 피드백을 다시 볼 수 있습니다.

**첫 연습 예시** — *주간 팀 미팅*을 열고 “What did you get done last week?”에 “I finished the first draft on Friday.”라고 답해 보세요. 이어서 “We’re on track.”을 저장하고, 이번에는 해당 예문의 강세를 의식하며 따라 말해 보세요.

## 업무 바꿔 말하기

**바꿔 말하기** 탭에서 내가 한 일을 네 가지 방식으로 설명해 보세요. ‘세 팀의 주간 보고 합치기’를 열면 `consolidate reports`, `combine reports`, `bring reports together`, `compile a report`가 각각 무엇을 강조하는지 예문과 함께 들으며 비교할 수 있습니다. **다른 상황 고르기**에서 `escalate`, `elaborate`처럼 배우고 싶은 동사나 한국어 업무 상황을 검색하세요.

**내가 한 일로 바꿔 연습하기**에 실제 업무를 한 줄 적고 **가리고 말하기**를 누르세요. 같은 일을 한국어 단서에 맞춰 영어로 말한 뒤 예문을 확인합니다. 내 영어 문장과 진도는 기기에 저장되며 완료한 연습은 **연습 기록**에서 다시 열 수 있습니다. 키 없이 사용할 수 있고, 선택한 마이크 녹음은 해당 표현에서만 다시 들을 수 있습니다.

## 업무 훈련실

홈의 추천 과제에서 바로 시작하거나, 업무 영어 목록에서 직접 활동을 고릅니다. 작성하던 과제가 있으면 홈에서 이어갈 수 있습니다. 회의 전에는 진행 상황을 세 줄로 인계하거나 같은 브리핑을 두 번 말해 봅니다. 회의 중에는 불분명한 지시를 다시 묻고, 이견에 대안을 제시하거나, 들은 내용에서 결정·담당자·기한을 정리합니다. 회의 뒤에는 후속 이메일을 쓰고 앞서 받은 피드백으로 초안을 고쳐 쓸 수 있습니다.

표현 복습에서는 내 노트에서 표현을 떠올리고, 새 업무 상황에 맞춰 자신의 문장으로 다시 씁니다. 숫자 듣기에서는 금액·날짜·시간을 받아 적습니다. 이 열 가지 활동은 API 키 없이 이용할 수 있습니다. 입력 기록과 복습 일정은 이 기기에 저장합니다. 두 번 말하기에서 만든 녹음은 활동을 떠나면 삭제됩니다. [주제별 출처와 설계 토론](history/CAD-006-workplace-curriculum.md)

## 업무 표현 사전

12개 업무 분야와 120개 상황에 맞춰 집필한 영어 표현 2,400개를 담았습니다.

홈의 **오늘의 표현 → 업무 표현 사전** 또는 **표현 노트 → 업무 표현 사전**에서 찾습니다. 회의 전에 영어로 어떻게 말할지 막히면 `마감`처럼 한국어 단어를 입력하거나, **회의** 분야에서 원하는 상황을 골라 보세요. 영어 표현의 일부로도 검색할 수 있습니다. 각 항목에는 실제로 쓸 수 있는 영어 문장과 한국어 뜻이 있습니다.

듣기 버튼으로 억양을 듣고, 다음 회의에서 쓸 문장은 저장하세요. **표현 노트 → 간격 복습하기**를 열면 한국어 뜻을 보고 영어 문장을 떠올린 뒤 확인할 수 있습니다. 사전은 앱에 동봉하며 검색·듣기·저장에는 API 키나 수업 제작 예산이 필요하지 않습니다.

## 회의 Speaking과 Writing

홈이나 시나리오에서 **Speaking 연습** 또는 **Writing 연습**을 엽니다. 한국어 회의 상황과 핵심 용어를 읽고 자신의 영어로 답하세요. **영어 힌트 보기**로 단어만 확인할 수 있습니다. 기본 상황은 출시 일정 조율, 병목 설명, 우선순위 결정 등 여덟 가지입니다.

- **Speaking**은 회의에서 발언하듯 녹음하거나 음성 파일을 제출합니다. Whisper 전사문으로 어휘와 문법을 평가합니다. 녹음 전에 **원음 포함 채점**을 선택하면 OpenAI 음성 모델에 원음과 전사문을 추가로 보내 유창성과 일관성, 발음도 평가합니다. 음성 평가에는 별도 API 사용료가 적용됩니다. [IELTS Speaking 기준표](https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf)
- **Writing**은 같은 회의 상대에게 보낼 영어 업무 메시지를 쓰는 연습입니다. **제출하고 채점하기**를 누르면 과제 달성도, 일관성과 응집성, 어휘, 문법을 평가합니다. 평가 기준은 IELTS General Training Writing Task 1에서 가져왔습니다. 원 시험은 150단어 이상의 편지를 요구하며, 앱의 짧은 업무 메시지는 별도 분량 조건 없이 연습할 수 있습니다. [IELTS Writing 기준표](https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf) · [공식 시험 형식](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-writing)
- 제출 후 **별도 리뷰 화면**에 항목별 연습 밴드, 판단 근거, 다음 시도의 개선점과 내가 작성하거나 말한 답변이 표시됩니다. 네 항목 모두 근거가 충분하면 같은 가중치로 평균을 내고 0.5 단위로 반올림해 종합 연습 밴드를 보여 줍니다. 각 수치는 이번 짧은 과제를 위한 AI 추정입니다. 채점 자료가 부족한 항목은 미평가로 남겨 둡니다. [IELTS 채점 안내](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail)
- 시도마다 결과를 자동 저장합니다. **연습 기록 → 해당 시도 → 리뷰 열기**에서 다시 보거나 같은 과제를 반대 모드로 연습할 수 있습니다. 키가 없는 가이드 모드에서는 직접 항목을 점검합니다.

**맞춤 학습 → 레슨 자동 제작**을 켜면 제출한 회의 답변에서 근거를 찾아 새 과제를 준비할 수 있습니다. **맞춤 학습**이나 각 모드의 첫 화면에서 아직 풀지 않은 개인별 과제를 열 수 있습니다. 직접 시작한 전사와 채점은 레슨 제작 예산과 별도로 청구됩니다.

## 이력서로 연습하는 모의면접

**모의면접**에서 **MBA** 또는 **외국계 기업**을 선택하고 이력서 전문을 붙여 넣으세요. 기업 면접에는 지원할 채용공고의 JD 전문도 넣습니다. 각 문서는 40,000자까지 입력할 수 있습니다. **설정**에 OpenAI API 키를 연결한 뒤 면접을 시작하면, AI 면접관이 지원 자료와 방금 한 답변을 바탕으로 영어 질문을 이어갑니다.

MBA에서는 HBS·Stanford GSB·Wharton이 공개한 면접 방식을 바탕으로 연습 질문을 생성합니다. 지원서의 특정 선택, 과거 행동의 구체적인 과정, 팀 토론에서의 기여처럼 특정 학교 방식이 두드러지면 학교명과 한국어 설명이 표시됩니다. 학교명은 생성한 연습 질문의 성격을 뜻합니다. [HBS 면접](https://www.hbs.edu/mba/admissions/application-process) · [Stanford GSB 면접](https://www.gsb.stanford.edu/programs/mba/admission/interviews) · [Wharton 면접](https://mba.wharton.upenn.edu/interview-process/)

질문을 듣고 마이크로 답하거나 영어로 입력하세요. 녹음한 답변은 전사문을 확인하고 수정한 뒤 제출합니다. 한 답변부터 면접을 마칠 수 있으며 한 회차는 최대 열 답변입니다. 종료하면 AI가 전체 문답을 비교해 가장 보완할 답변의 원문, 한국어 피드백과 다시 말할 때 시도할 점을 보여줍니다. 같은 질문에 다시 답하고 처음 답변과 비교하세요.

면접 질문·리뷰 요청은 이력서, 기업 모드의 JD, 면접 문답을 OpenAI에 전송합니다. 질문 생성에는 같은 지원 자료로 연습한 최근 질문도 활용합니다. 마이크를 사용하면 원음을 OpenAI에 보내 전사합니다. 각 요청에는 사용자의 OpenAI API 요금이 적용됩니다. 기기 저장을 선택하면 앱을 다시 열어 이어갈 수 있습니다. 저장을 선택하지 않은 면접 내용은 현재 창에서만 유지됩니다.

## 자유대화와 기억

**자유대화**는 시나리오 진행도나 수업 제작 예산에 관계없이 열 수 있습니다. 키를 연결하면 원하는 주제로 영어를 말하거나 입력해 AI와 대화합니다. 다시 열었을 때 지난 대화에서 남아 있는 약속이나 관심사를 바탕으로 이어갈 수 있습니다. 키가 없는 가이드 모드는 기기에서 준비된 질문으로 말하기를 연습합니다.

- **최근 문답**은 내 발화와 AI 응답을 한 쌍으로 셉니다. 기본은 8쌍이고, 정한 수만큼 원문 전체를 다음 자유대화에 제공합니다.
- **주제 기억**은 기본 6개입니다. 사용자가 이번에 실제로 말한 새 사실이나 정정에 근거해 갱신합니다. 공간이 차면 실제 갱신이 가장 오래된 주제부터 내보냅니다. 단순 조회는 갱신으로 세지 않습니다.
- 한 주제에 남기는 세부 사실은 최대 4개입니다. 오래된 사실은 7일 또는 12번의 새 문답 이후 최신 2개 범위로, 21일 또는 32번 이후 최신 1개 범위로 줄어듭니다. 45일 또는 80번 이후에는 만료됩니다. 앱을 다시 열어 기억을 읽을 때도 지난 시간이 반영됩니다.
- **맞춤 학습 → 대화 기억**에서 최근 문답은 0–20쌍, 주제는 0–16개로 지정합니다. 한도를 낮추면 오래된 항목부터 즉시 정리합니다. 둘 다 0으로 저장하면 기억 내용을 비우고 이후 자유대화를 매번 새 문맥에서 시작합니다. 일반 학습 기록에는 자유대화의 시간과 횟수를 남깁니다.

## 다음 수업이 만들어지는 과정

1. **맞춤 학습 → 레슨 자동 제작**에서 월 예산을 USD로 입력하고 자동 제작을 켭니다. 처음에는 꺼져 있고 예산은 0달러입니다.
2. 자유대화나 역할극에서 영어로 답합니다. 제작을 켠 뒤의 AI 연습에서 얻은 발화·교정, 직접 요청한 발음 평가의 판별 가능한 피드백이 새 근거가 됩니다. 이전 역할극의 AI 교정을 활용하고 싶다면 **이전 피드백 연결**을 누릅니다. 한 번에 최근 최대 4개를 연결합니다.
3. 앱이 실행 중이면 근거를 최대 4건씩 모아 백그라운드에서 검토합니다. 현재 보유한 학습 근거가 부족하면 기다립니다. 제작된 수업에는 연습할 표현·예문과 **만든 근거**가 표시됩니다.
4. 예를 들어 지난 일을 말하면서 “Yesterday I send the proposal”이라는 표현을 쓰면 과거형을 연습할 수업이 생길 수 있습니다. 그 수업에서 올바르게 말한 발화도 다시 검토합니다. AI는 실제 답변에 따라 약점 상태를 바꾸고 새로운 상황의 수업을 만들 수 있습니다.

제작기는 요청을 보내기 전에 이번 요청의 최대 예상 비용을 예약하고, 성공 시 API가 보고한 토큰 사용량으로 정산합니다. 남은 돈이 부족하면 대기하다가 예산 상향이나 다음 UTC 월에 재개합니다. 전송 결과나 사용량을 확인할 수 없으면 예약액을 보수적으로 차감합니다. 화면의 차감액은 앱의 제작 장부 기준입니다. 적용 단가는 고정된 제작 모델의 표준 글로벌 텍스트 요금입니다. 직접 시작한 Whisper 전사·AI 대화·원음 평가는 별도 API 사용량입니다. [제작 모델 가격](https://developers.openai.com/api/docs/models/gpt-5.4-mini)

macOS에서 앱 창을 닫아도 프로세스가 살아 있으면 제작이 계속됩니다. ⌘Q로 앱을 완전히 종료하면 대기하고, 다음 실행에서 예산과 대기열을 복원합니다. 자동 제작을 끄면 전송 전인 근거를 지우며 이미 전송한 요청은 정산합니다.

## 발음과 억양 연습

- **녹음 관찰**은 기기에서 음높이의 분포, 말끝의 변화, 0.5초 이상의 쉼을 추정합니다. 마이크나 주변 소음에 영향을 받으며, 발음의 정답률을 측정하는 검사는 아닙니다.
- **따라 말하기**는 예시 음성과 내 녹음을 들려주고 문장별 강세·연결 팁을 제공합니다. Whisper가 반환한 시간 정보가 있으면 인식된 단어만 다시 들을 수 있습니다. 단어가 다르게 인식되었을 때는 원음을 들어 확인하세요.
- **AI 발음 피드백 받기**는 따라 말하기 결과에서 선택합니다. 원음과 기준 예문을 음성 모델에 보내 들리는 특징 하나와 다시 시도할 구체적인 연습을 요청합니다. 녹음의 판단이 어려우면 그 한계를 표시합니다. [OpenAI 음성 모델 안내](https://developers.openai.com/api/docs/guides/audio-chat-completions)

## 데이터와 비용

키를 연결한 AI 모드에서는 녹음 또는 선택한 파일을 OpenAI로 전송합니다. 전사문과 최근 대화도 문맥에 맞는 응답을 생성하는 데 사용합니다. 발음 피드백은 사용자가 버튼을 누를 때 추가 음성 요청이 발생합니다. 개인 OpenAI 계정의 API 사용료가 적용됩니다.

원본 녹음은 현재 연습 중 다시 듣기용 메모리에 둡니다. 연습을 떠나면 재생용 녹음을 해제합니다. 대화 텍스트, 피드백, 표현 노트, 목표 및 기록은 이 기기의 앱 프로필에 저장합니다. API 키는 Electron의 OS 암호화 저장소를 이용하거나, 개발 실행 시 설정한 환경 변수에서 읽습니다. 환경 변수에 있는 키가 우선합니다.

마이크 권한을 거부했다면 macOS **시스템 설정 → 개인정보 보호 및 보안 → 마이크**에서 Cadence 권한을 켠 후 다시 엽니다.

**설정 → 영어 목소리 → 미리 듣기**에서 튜터의 목소리를 비교해 보세요. 이 Mac에서는 기본으로 Samantha(미국 영어)를 사용하며 Daniel(영국 영어)도 선택할 수 있습니다. **설정 저장**을 누르면 튜터 답변, 따라 말하기와 표현 노트에 같은 목소리가 적용됩니다. 영어 음성 재생은 기기에서 처리되므로 추가 API 요금이 없습니다.

## 소스에서 실행

Node.js 24 LTS 및 npm을 사용합니다. 이 프로젝트에는 Electron 버전과 빌드 도구 버전을 고정한 잠금 파일이 있습니다.

```sh
npm ci
npm start
```

```sh
npm test
npm run test:studio
npm run test:interview
npm run test:adaptive
npm run test:meeting
npm run test:workplace
npm run package:mac
```

`npm run test:studio`는 임시 프로필에서 실제 Electron 창과 합성 마이크를 사용합니다. OpenAI 응답은 고정된 테스트 데이터로 대체해 녹음, 전사 요청, 대화 문맥, 선택형 발음 코칭, 기록 저장을 검사합니다.

`npm run test:adaptive`는 두 번의 독립 Electron 실행으로 자유대화 기억 복원과 정리, 제작 예산 중지·재개, 생성한 수업에서 다시 학습 근거가 생기는 흐름을 검증합니다. 외부 API 응답은 합성 자료를 사용합니다.

macOS 패키징은 빌드를 실행한 Mac의 아키텍처에 맞춰 로컬 서명된 앱 번들을 생성합니다. 내려받아 다른 기기에 배포하기 위한 Apple Developer ID 서명 및 공증은 포함하지 않습니다.

| 환경 변수                    | 기본 동작                                                      |
| ---------------------------- | -------------------------------------------------------------- |
| `OPENAI_API_KEY`             | 미설정 시 앱 설정에 저장한 키 사용                             |
| `OPENAI_TRANSCRIPTION_MODEL` | `whisper-1` 사용. `gpt-transcribe`로 교체 가능                 |
| `OPENAI_CHAT_MODEL`          | `gpt-5.4-mini`로 대화와 표현·문법 피드백 생성                  |
| `OPENAI_PRONUNCIATION_MODEL` | `gpt-audio-1.5`로 선택한 녹음의 발음 코칭과 Speaking 원음 채점 |

2026년 11월 확인 기준으로 OpenAI는 2027년 2월 26일에 `whisper-1`을 종료할 예정입니다. 이후에는 `OPENAI_TRANSCRIPTION_MODEL=gpt-transcribe npm start`로 전사 모델을 변경할 수 있습니다. 단어 구간 재생은 전사 모델이 단어 시간을 제공할 때 활성화됩니다. [OpenAI 모델 종료 일정](https://developers.openai.com/api/docs/deprecations)

## 커밋 검사와 GitHub Releases

개발 환경에서 `npm ci`를 실행한 뒤 Git 훅을 설치합니다. [pre-commit 설치 안내](https://pre-commit.com/#installation)

```sh
pre-commit install
npm run format:check
```

커밋할 파일의 포맷이 달라지면 훅이 파일을 고칩니다. 변경 내용을 확인해 다시 스테이징하고 커밋하세요. PR에서는 포맷·단위 검사, Electron 화면 검사, Apple Silicon 패키지 검사가 모두 통과해야 병합할 수 있습니다. `main`에 병합하면 검사를 통과한 Apple Silicon 앱이 GitHub Releases에 올라갑니다. [Apple Silicon ZIP](https://github.com/Jangmin-Lee/english-tutor/releases/latest/download/Cadence-mac-arm64.zip) · [SHA-256](https://github.com/Jangmin-Lee/english-tutor/releases/latest/download/Cadence-mac-arm64.zip.sha256) · [자동화 작업 이력](history/CAD-007-github-release.md)

## 프로젝트 기록

역할 분담 및 인수인계는 [Agent.MD](Agent.MD)에 있습니다. [기본 스튜디오](history/CAD-001-speaking-studio.md), [맞춤 학습·자유대화](history/CAD-002-adaptive-learning.md), [튜터 목소리](history/CAD-003-tutor-voice.md), [회의 즉석 설명](history/CAD-004-meeting-brief.md), [Speaking·Writing 채점 리뷰](history/CAD-005-skills-review.md)의 지시·분석·검증은 각각 하나의 파일에서 이어 기록합니다.

Claude 디자인 작업에는 프로젝트에 설치한 Anthropic의 frontend-design과 design-critique를 사용합니다. [화면 평가·설치 출처·검증](history/CAD-008-learning-journey.md)
