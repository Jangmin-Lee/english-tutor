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

### 로컬 패키지와 PR 검사

`npm run package:mac`은 `dist/<버전>/`에 로컬 검사용 앱을 ad hoc 서명으로 만듭니다. Apple Silicon Mac에서 ZIP에 든 앱을 열어 확인하려면 다음 명령을 순서대로 실행하세요.

```sh
npm run package:mac
npm run archive:mac
npm run test:bundle
```

PR은 Linux 포맷·단위 검사, macOS Electron 화면 검사와 Apple Silicon 번들 검사를 거칩니다. PR에 사용할 인증서는 필요하지 않습니다. [CI 설정](../../.github/workflows/ci.yml)

### 공식 설치 파일을 배포하는 방법

배포에는 Apple Developer Program 팀의 유효한 **Developer ID Application** 인증서와 이에 대응하는 개인 키, Apple 공증 서비스에 접근할 수 있는 App Store Connect **팀 API 키**가 필요합니다. 인증서는 Keychain Access에서 개인 키를 포함한 암호화된 `.p12` 파일로 내보냅니다. 공증용 API 키를 생성할 때 Key ID와 Issuer ID도 확인하세요. [Apple Developer ID 안내](https://developer.apple.com/developer-id/) · [App Store Connect API 키 안내](https://developer.apple.com/documentation/appstoreconnectapi/creating-api-keys-for-app-store-connect-api)

저장소의 **Settings → Environments → macos-release → Environment secrets**에 다음 항목을 등록하세요. 이 환경은 `main` 브랜치 배포만 허용합니다. 환경 관리와 서명 자격 증명 접근은 배포 담당자에게만 허용하세요. 인증서·키 원본과 암호는 채팅·이슈·커밋·로그에 남기지 마세요.

| 환경 시크릿        | 등록할 값                                                                        |
| ------------------ | -------------------------------------------------------------------------------- |
| `CSC_LINK`         | 암호로 보호한 Developer ID Application 인증서 및 개인 키(`.p12`)의 Base64 텍스트 |
| `CSC_KEY_PASSWORD` | 위 `.p12` 내보내기에 사용한 암호                                                 |
| `APPLE_TEAM_ID`    | 서명 인증서에 표시된 Apple 개발자 팀 ID                                          |
| `APPLE_API_KEY_P8` | App Store Connect 팀 API 개인 키(`.p8`)의 여러 줄 원문                           |
| `APPLE_API_KEY_ID` | 위 API 키의 Key ID                                                               |
| `APPLE_API_ISSUER` | 위 API 키를 발급한 팀의 Issuer ID                                                |

`main` 병합 후 CI의 검사가 통과하면 공식 배포 작업이 실행됩니다. 처음으로 시크릿을 등록하거나 배포 설정을 수정한 뒤에는 **Actions → CI → Run workflow**에서 브랜치를 `main`으로 선택해 다시 실행하세요. 서명 또는 공증을 마칠 수 없으면 공개 설치 파일을 게시하지 않습니다. Apple Silicon Mac에서 배포 담당자가 같은 빌드를 실행할 때는 `APPLE_API_KEY`에 소유자만 읽을 수 있는 `.p8` 파일의 절대 경로를 지정하고 나머지 서명 환경을 설정한 뒤 `npm run release:mac`을 실행합니다. CI는 `APPLE_API_KEY_P8`로 임시 파일을 준비합니다.

공식 빌드는 Hardened Runtime과 Developer ID 서명, Apple 공증, 티켓 첨부 및 Gatekeeper 검사를 거칩니다. 릴리스에는 Applications 폴더로 복사할 수 있는 `Cadence-mac-arm64.dmg`, 호환 ZIP, 각 파일의 SHA-256 체크섬을 게시합니다. 사용자에게는 릴리스의 DMG를 안내하세요. [배포 목록](https://github.com/Jangmin-Lee/english-tutor/releases) · [Apple 공증 절차](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution)

배포 앱에 포함된 오픈소스 고지는 Finder에서 Cadence를 보조 클릭한 뒤 **패키지 내용 보기 → Contents → Resources → licenses**에서 열 수 있습니다. Electron 및 Node.js를 포함한 런타임 고지와 macOS 프레임워크 고지를 함께 제공합니다. Electron을 업그레이드할 때는 고정 버전의 DEPS와 Squirrel 빌드 파일에서 프레임워크 버전을 확인하고 아래 고지 원문도 갱신하세요. [Electron 45.5.0 DEPS](https://github.com/electron/electron/blob/v45.5.0/DEPS) · [Squirrel 빌드 구성](https://github.com/electron/electron/blob/v45.5.0/patches/squirrel.mac/build_add_gn_config.patch)

- Mantle에는 Proton 고지가 포함되며 ReactiveObjC와 함께 libextobjc 코드를 사용합니다. [Mantle 고지](https://github.com/Mantle/Mantle/blob/2a8e2123a3931038179ee06105c9e6ec336b12ea/LICENSE.md) · [ReactiveObjC 고지](https://github.com/ReactiveCocoa/ReactiveObjC/blob/74ab5baccc6f7202c8ac69a8d1e152c29dc1ea76/LICENSE.md) · [libextobjc 고지](https://github.com/jspahrsummers/libextobjc/blob/bdec77056a38a52bc8f30a19cec52d66a70e7bf6/LICENSE.md)
- Squirrel에 포함되는 Sparkle 바이너리 패치 코드에는 bsdiff 고지가 적용됩니다. Sparkle 원본의 전체 고지를 동봉합니다. [Sparkle 고지](https://github.com/sparkle-project/Sparkle/blob/79bc9e872948e47877e76f194cb0c8e0412b0b90/LICENSE)

공개 파일 확인 시에는 DMG와 대응하는 `.sha256`을 같은 폴더에 내려받아 아래 명령을 실행하세요.

```sh
shasum -a 256 -c Cadence-mac-arm64.dmg.sha256
xcrun stapler validate Cadence-mac-arm64.dmg
spctl --assess --type open --context context:primary-signature --verbose=4 Cadence-mac-arm64.dmg
```

마지막으로 브라우저로 내려받은 DMG를 깨끗한 Mac 사용자 계정에서 열고 일반 설치 절차로 앱을 복사합니다. 응용 프로그램에서 처음 실행해 API 키 없이 홈 연습을 저장하고 앱을 다시 열어 기록을 확인하세요. [사용자 설치 안내](../../README.md)

### 개인정보 문의 운영

대한민국 배포를 준비하는 **Jangmin Lee(개인 개발자)**가 개인정보 문의를 비공개 이메일로 접수합니다. Gmail의 개인정보 문의 메일·첨부와 운영자가 별도로 보관한 제보 사본은 문의 처리 완료 후 30일 이내에 휴지통에서도 영구 삭제하세요. GitHub 원본 기록의 삭제 요청은 서비스 절차를 확인해 안내하세요. [운영자 이메일](mailto:rmsidrkdlq2@gmail.com) · [사용자에게 공개한 처리 안내](../privacy.md)

한국 이용자를 대상으로 운영한다면 운영자가 직접 처리하는 지원 정보와 개인 API 키로 Mac에서 외부 서비스에 보내는 학습 자료의 처리 주체를 각각 검토하세요. 적용되는 경우 처리방침에 보유 기간과 고충 처리 연락처를 명시하고, 국외 이전의 근거와 이전받는 자·국가·목적·시점·방법·보유 기간을 확인하세요. [개인정보 보호법 제30조](https://www.law.go.kr/법령/개인정보보호법/제30조) · [국외 이전에 관한 제28조의8](https://www.law.go.kr/법령/개인정보보호법/제28조의8)

## 프로젝트 기록

역할 분담 및 인수인계는 프로젝트 협업 규약에 있습니다. 각 작업의 지시·분석·검증은 하나의 이력 파일에서 이어 기록합니다. [협업 규약](../../Agent.MD) · [기본 스튜디오](../../history/CAD-001-speaking-studio.md) · [맞춤 학습·자유대화](../../history/CAD-002-adaptive-learning.md) · [튜터 목소리](../../history/CAD-003-tutor-voice.md) · [회의 즉석 설명](../../history/CAD-004-meeting-brief.md) · [Speaking·Writing 채점 리뷰](../../history/CAD-005-skills-review.md)

흑백 인터페이스에는 Claude Code에서 Hallmark, frontend-design, design-critique를 사용했습니다. [모노톤 디자인과 검증 이력](../../history/CAD-014-monochrome-studio.md) · [기존 화면 평가와 스킬 출처](../../history/CAD-008-learning-journey.md)
