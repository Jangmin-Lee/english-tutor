# CAD-README-001 · GitHub 저장소 README

## 2026-11-29 23:36 KST · 요청과 범위

사용자는 Cadence의 GitHub 저장소 첫 화면에 이 프로젝트의 사용 언어 비율과 여러 지표를 보고 싶다고 했다. 처음에는 계정 프로필 작업으로 해석했으나 사용자가 대상을 바로잡았다. 개인 프로필 저장소에는 게시한 변경이 없다. 독립 작업 사본에서 기존 설치·학습·비용·개발 문서를 보존한다.

| 세부 작업        | 담당과 소유 파일                        | 인계 및 확인 조건                                                                                   |
| ---------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| CAD-README-001-D | Claude Code 디자인 검토, 파일 수정 없음 | 실제 화면을 보고 방문자가 다운로드 또는 첫 연습으로 이동하는 순서, 좁은 화면에서의 배지와 링크 검토 |
| CAD-README-001-Q | 독립 검증 담당, 파일 수정 없음          | 공개 저장소의 기본 브랜치 언어 바이트, 최신 ZIP·체크섬, 실제 앱 스크린샷 확인                       |
| CAD-README-001-R | Codex 리드, README.md·언어 그래프·이력  | 링크가 열리고, 언어 합계가 100%이며, 기존 안내가 유지되는지 GitHub 렌더러로 확인                    |

## 23:38 KST · 인계와 판단

- CAD-README-001-D. 요청·실제 모델은 `claude-fable-5-2`이며 격리된 설계 브리프에 프로젝트의 `frontend-design`과 `design-critique` 지침을 제공했다. Claude는 초안 구조를 검토했고 최종 문서와 자산은 Codex가 작성했다. 텍스트 다운로드 링크, 상태를 설명하는 배지, 한국어 대체 텍스트, 집계 출처 표시를 반영한다.
- CAD-README-001-Q. 기본 브랜치의 집계는 JavaScript 798,688 B, CSS 123,719 B, HTML 1,129 B로 합계 923,536 B다. 최신 릴리스에서 Apple Silicon ZIP과 SHA-256 파일을 확인했다. 홈 이미지는 1.4.1 실제 패키지에서 기록한 1180×737 화면이다.

## 23:40 KST · 로컬 검증과 게시 결정

- GitHub Markdown 렌더러에서 배지 세 개가 같은 줄에 배치되고, 상대 파일·섹션 링크와 이미지 다섯 개의 대체 텍스트가 보존됐다. 코드 바이트 합계에서 반올림한 세 비율이 그래프 구간과 일치한다. 설치 안내부터 문서 끝까지 기존 내용을 대조했다.
- GitHub Actions·Shields 배지의 응답은 각각 CI 통과, 릴리스 v1.4.1-ebc25a8c84dd, Electron 45.5.0이다. 상단 다운로드 링크는 실제 ZIP으로 연결돼 HTTP 200을 반환했다.
- `npm ci --offline`, `npm run format:check`, `npm test`(43/43), `git diff --check` 통과. 사용자 승인에 따라 PR의 세 필수 검사 성공 후 병합하고, main 릴리스 산출물을 검증한다. [릴리스](https://github.com/Jangmin-Lee/english-tutor/releases/latest) · [배포 ZIP의 SHA-256](https://github.com/Jangmin-Lee/english-tutor/releases/latest/download/Cadence-mac-arm64.zip.sha256)

## 23:47 KST · 병합 및 릴리스 확인

독립 검증에서 실제 GitHub README를 Chrome 390×960과 1440×960으로 열어 이미지 다섯 개, 첫 연습·소스 실행 앵커, 가로 넘침이 없는 것을 확인했다. [PR #3](https://github.com/Jangmin-Lee/english-tutor/pull/3)의 필수 검사 세 개가 통과해 23:43 KST에 main으로 병합했다. 게시된 README의 Git 객체는 작업 사본과 동일했다.

main의 [CI 실행](https://github.com/Jangmin-Lee/english-tutor/actions/runs/46274432590)에서 포맷·단위, macOS 학습 흐름, ZIP 재실행, 릴리스 게시가 모두 성공했다. [릴리스 v1.4.1-ce58b682fcce](https://github.com/Jangmin-Lee/english-tutor/releases/tag/v1.4.1-ce58b682fcce)의 ZIP과 체크섬을 별도로 내려받아 `shasum -a 256 -c`의 OK를 확인했다. ZIP SHA-256은 `765c04c7c77e4a2c5748e76ce7c69baeb35b5145ab36786c25bd3fa7cf949f20`이다. macOS 실행 검사는 CI가 합성 자료로 수행했다.

## 2026-11-29 23:52 KST · 코드 변경 후 언어 비율 자동 갱신

사용자는 기존 사용 언어 수치와 막대를 코드 변경 시 자동으로 갱신해 달라고 요청했다. 기본 브랜치에 들어온 커밋의 GitHub Linguist 바이트를 한 번 계산해 숫자·그래프를 함께 만들고, 보호된 main과 앱 배포 흐름에 통계용 커밋을 추가하지 않는다.

| 작업              | 담당과 소유 파일                            | 검증 조건                                                                           |
| ----------------- | ------------------------------------------- | ----------------------------------------------------------------------------------- |
| CAD-README-001-AR | 기능 담당, 통계 생성 스크립트와 전용 테스트 | 새 언어·빈 집계·동률·퍼센트 반올림·그래프와 표 일치 검증                            |
| CAD-README-001-AQ | 독립 검증 담당, 파일 없음                   | 공식 도구와 정확한 커밋 입력, 렌더링·자동 갱신 결과 검증                            |
| CAD-README-001-AW | Codex 리드, README·워크플로·이력            | PR에서 읽기 전용 검증, main에서 별도 브랜치에 결과 게시, 실제 링크와 배포 횟수 확인 |

23:56 KST. 고정한 공식 Linux 이미지의 실제 CLI 버전은 9.3.0이다. 기존 main 커밋 ce58b68을 읽기 전용 복제본에서 분석한 바이트는 JavaScript 800,333, CSS 123,848, HTML 1,129였다. git 객체의 파일 크기 합계와도 일치한다. 이전 README의 REST API 스냅샷과 차이가 있어, 앞으로의 집계 기준을 해당 커밋에서 직접 실행한 Linguist로 명시했다. 로컬에서 포맷과 단위 테스트 46개(새 회귀 테스트 3개 포함)가 통과했다.
