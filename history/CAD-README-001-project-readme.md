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
