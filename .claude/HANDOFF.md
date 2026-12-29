# 프로필 README 인계

## 현재 진행 상태
- 2026-12-29 에 README 를 새로 만들었다. 오른쪽 위에 움직이는 컨테이너선 그림(폭 380), 그 왼쪽에 소개와 링크, 아래로 하는 일, 개인 프로젝트, 기술 목록이 있다. 그림을 누르면 포트폴리오가 열린다. 폰에서는 그림이 맨 위에 온다.
- 그림은 `assets/ship.svg` 하나다. GIF 와 스크립트를 쓰지 않는다. 납작한 판마다 기울기를 CSS 로 움직여서 도는 것처럼 보이게 한다. '동작 줄이기'를 켠 방문자에게는 멈춰 있다.
- 파란 컨테이너 9개가 클라우드, 오른쪽 면이 데이터, 윗면이 언어와 프레임워크다.
- 그림은 `tools/ship.mjs` 가 만든다. 컨테이너에 붙는 로고는 맨 위의 `CLOUD`, `DATA`, `CODE`, 색은 `COLOR`, 도는 폭과 속도는 `SWING`, `SECONDS` 에서 고치고 `node tools/ship.mjs` 를 돌리면 `assets/ship.svg` 가 다시 만들어진다. 로고를 새로 넣으려면 `tools/logos.json` 에 모양을 더한다.
- 기술 목록은 `.github/workflows/readme.yml` 이 하루에 한 번(20:23 UTC) `tools/readme.mjs` 를 돌려 포트폴리오의 Stack 창과 맞춘다. 바뀐 것이 있을 때만 커밋한다. 클라우드 줄만 `FIRST` 순서로 앞에 세운다.
  - 포트폴리오를 못 읽거나 묶음 이름이 바뀌면 README 를 건드리지 않고 실패로 끝난다. 묶음 이름을 바꿨다면 `ROWS` 도 같이 고친다.
  - 60일 동안 커밋이 없으면 GitHub 이 예약을 끄므로, 돌 때마다 예약을 다시 켠다.

## 미완성 작업
- Safari, Firefox, GitHub 앱에서는 확인하지 못했다.
- 자동으로 바뀌는 것은 글 목록이다. 그림 속 로고는 `tools/ship.mjs` 를 고쳐야 바뀐다.

## 다음 할 일
- 기술이 늘어 그림 속 로고도 바꿔야 하면 `tools/ship.mjs` 를 고치고 바뀐 그림을 먼저 보여 준다.

## 주의사항
- 사용자가 정한 것: 그림에 이름을 넣지 않는다. 색은 남색, 파랑, 흰색만 쓴다. 밝은 화면에서도 같은 어두운 그림을 쓴다. 클라우드 기술이 맨 앞에 온다.
- 소개는 짧은 합니다체로, 하는 일과 프로젝트는 명사로 끝나는 한 줄로 쓴다. "요즘은", "원래는", "~하는 편입니다" 같은 말은 쓰지 않는다.
- 개인 프로젝트는 이름과 한 줄 설명만 적는다. 사진과 긴 설명은 넣지 않는다.
- 그림을 크게 쓰지 않는다.
- README 의 `stack:start` 와 `stack:end` 사이는 손으로 고치지 않는다. 기술은 원본에서 더하거나 뺀다.
- 로고 모양은 simple-icons(CC0)에서, AKS, EKS, gRPC 글자는 Inter 글꼴(OFL)에서 가져와 도형으로 바꿨다.
- 커밋 작성자는 AwesomeYelim 으로 한다. 회사 이메일을 쓰지 않는다.

## 관련 파일 경로
- `README.md`, `assets/ship.svg`
- `tools/readme.mjs`, `.github/workflows/readme.yml`
- `tools/ship.mjs`, `tools/logos.json`
- 기술 목록의 원본: resume-engine 의 `tools/data/portfolio.text.json`(`stackGroups`). 여기서 portfolio 의 `data/profile.web.json` 이 만들어지고, README 는 그 파일을 읽는다.
