# CAD-007 · 커밋 포맷 검사와 GitHub 배포

2026-11-29 22:20 KST 착수. 커밋 시 포맷 교정, PR 자동 심사, main 반영 후 macOS 앱을 GitHub Releases에서 다운로드하는 것이 완료 조건이다. 현재 로컬 main에는 최초 커밋과 원격 주소가 없다. 실제 원격은 사용자에게 문의했다.

| 작업             | 담당                        | 소유 및 인수 조건                                                                                                                                               |
| ---------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 자동화 구현      | Claude Code Fable 5.2 xhigh | .github/workflows, pre-commit 및 Prettier 설정, npm 스크립트, 배포용 스크립트. PR의 읽기 권한 검사와 main 전용 릴리즈를 분리하고 재실행·무결성·빌드 대상을 확인 |
| 독립 검증        | CI 검증 담당                | 포맷 위반과 교정, CI 설정, 실제 macOS 앱 압축 및 재개봉. 원격 없이 실행 가능한 검증 수행                                                                        |
| 배포 대상과 안내 | Lead                        | 새 릴리즈 버전·사용 안내·서명 상태·원격에서만 확인할 항목과 실제 결과를 기록                                                                                    |

사용자가 배포 대상 Jangmin-Lee/english-tutor를 지정했다. gh repo view에서 공개·빈 저장소와 관리자 권한을 확인하고 origin을 연결했다. 첫 배포 Actions 완료, 실제 다운로드와 무결성 검사까지 인수 범위에 포함한다.

22:44 KST 중간 검토. 실제 모델 claude-fable-5-2가 포맷·빌드·압축 및 Actions를 작성했다. Claude CLI의 파일 권한으로 훅 설정 쓰기가 거부돼, Claude가 인계한 YAML을 Lead가 검토·설치했다. Prettier 3.6.2를 npm 잠금 파일에 반영하고 기존 소스 포맷 적용 후 43개 단위 검사를 통과했다. 공개본 재실행 시 기존 첨부 파일 검증과 GitHub 릴리즈 대기열, 패키지 화면의 실제 진입점 검사를 보완하도록 지시했다.

독립 임시 Git 저장소에서 공백이 든 경로의 포맷 위반을 PR 검사와 실제 커밋 훅이 검출했다. 자동 교정 뒤 재스테이징·커밋은 성공했다. 문법 오류 커밋은 차단했고 부분 스테이징 충돌 때 인덱스 및 작업 중 텍스트를 보존했다. pre-push 포맷 검사도 실패·교정 후 통과했다.

22:51 KST GitHub의 기존 main 보호 규칙과 ruleset이 비어 있음을 확인했다. PR에서 Gate (format, unit tests), Renderer smoke (macOS arm64), Bundle (macOS arm64)의 세 상태 검사를 통과하도록 main에 적용했다.

23:00 KST 첫 호스팅 검사. 첫 통합 스냅샷의 Linux 포맷·단위 검사는 통과했다. 새 홈 추천의 미연결을 렌더러 검사가 발견했다. macOS PR에서 electron-builder가 서명을 자동 생략한다는 로그도 확인했다. 원본 및 ZIP에서 동일한 서명 오류가 재현돼, 인증서나 비밀이 없는 읽기 전용 패키징 단계에서 명시적인 ad-hoc 서명을 허용하고 검증 실패 시 명령을 종료하도록 Claude가 수정했다. [실패를 포착한 검사](https://github.com/Jangmin-Lee/english-tutor/actions/runs/46270241250)

23:07 KST 첫 배포 완료. [PR 1](https://github.com/Jangmin-Lee/english-tutor/pull/1)에서 세 필수 검사 통과 후 main에 병합했다. [main 실행](https://github.com/Jangmin-Lee/english-tutor/actions/runs/46270794464)이 ZIP을 만들고 자체 서명 검사와 실행, 공개 전 재다운로드 검사를 거쳐 릴리즈를 게시했다. 인증 헤더 없는 최신 다운로드 URL에서 122,321,225바이트의 ZIP과 SHA-256 파일을 내려받았다. shasum, ditto 압축 해제, codesign --verify --deep --strict, 번들 버전 및 커밋 태그가 모두 일치했다. [검증된 1.4.0 릴리즈](https://github.com/Jangmin-Lee/english-tutor/releases/tag/v1.4.0-e9dc9718ea4d)

1.4.1은 최종 시각 검토에서 반영한 홈·이메일 리뷰 변경을 포함한다. 로컬 ZIP에서 앱의 창과 홈이 열렸고, 그 패키지의 10개 과제와 저장·복원을 재확인했다. 이후 main 병합마다 같은 워크플로가 버전과 커밋별 태그에 첨부 파일을 생성하며, 다음 링크가 게시 결과를 가리킨다. [최근 배포](https://github.com/Jangmin-Lee/english-tutor/releases/latest) · [Apple Silicon ZIP](https://github.com/Jangmin-Lee/english-tutor/releases/latest/download/Cadence-mac-arm64.zip) · [체크섬](https://github.com/Jangmin-Lee/english-tutor/releases/latest/download/Cadence-mac-arm64.zip.sha256)
