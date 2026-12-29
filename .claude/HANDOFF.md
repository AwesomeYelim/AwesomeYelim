# 프로필 README 인계

## 현재 진행 상태
- 2026-12-29 에 README 를 새로 만들었다. 오른쪽 위에 움직이는 컨테이너선 그림(폭 380), 그 왼쪽에 소개와 링크(포트폴리오, 블로그, 인스타그램 awesomeyelim)가 있다. 그 아래 하는 일은 2열 표, 개인 프로젝트는 도는 지구본 그림과 이름 10개, 기술은 3열 표다. 배나 지구본을 누르면 포트폴리오가 열린다. 폰에서는 그림이 맨 위에 온다.
- 표는 본문 오른쪽 끝까지 찬다. GitHub 은 표 폭을 내용에 맞추므로, 2열 표는 첫 줄의 두 칸에 `width="50%"`, `width="600"` 을 주고, 기술 표는 `33%`, `33%`, `400` 을 준다. 이 값을 빼면 오른쪽이 다시 빈다.
- 프로필 README 의 글자는 14px, 본문 폭은 최대 846px 이고 사용자 창에서는 731px 이다. 미리 볼 때 이 크기로 맞춘다.
- 그림은 배 `assets/ship.svg` 와 지구본 `assets/globe.svg`(폰은 `assets/globe-phone.svg`)다. GIF 와 스크립트를 쓰지 않는다. 납작한 판마다 기울기를 CSS 로 움직여서 도는 것처럼 보이게 한다. '동작 줄이기'를 켠 방문자에게는 멈춰 있다.
- 파란 컨테이너 9개가 클라우드, 오른쪽 면이 데이터, 윗면이 언어와 프레임워크다.
- 배는 `tools/ship.mjs` 가 만든다. 컨테이너에 붙는 로고는 맨 위의 `CLOUD`, `DATA`, `CODE`, 색은 `COLOR`, 도는 폭과 속도는 `SWING`, `SECONDS` 에서 고치고 `node tools/ship.mjs` 를 돌리면 `assets/ship.svg` 가 다시 만들어진다. 로고를 새로 넣으려면 `tools/logos.json` 에 모양을 더한다.
- 지구본은 `tools/globe.mjs` 가 만든다. 겉면의 화면은 `tools/screens` 의 27장(248x186)이고 어디에 붙일지는 맨 위 `ROWS` 에 적는다. 크기는 맨 아래 `draw` 의 `width`, `height`, `radius`, 도는 시간은 `SECONDS` 에서 고치고 `node tools/globe.mjs` 를 돌린다.
  - 화면은 모두 이미 공개된 것이다. QUESTBOARD 는 비공개라 포트폴리오에 공개된 영상에서만 뽑는다.
- 기술 목록은 `.github/workflows/readme.yml` 이 하루에 한 번(20:23 UTC) `tools/readme.mjs` 를 돌려 포트폴리오의 Stack 창과 맞춘다. 표도 이 파일이 만든다. 바뀐 것이 있을 때만 커밋한다. 클라우드 칸만 `FIRST` 순서로 앞에 세운다.
  - 포트폴리오를 못 읽거나 묶음 이름이 바뀌면 README 를 건드리지 않고 실패로 끝난다. 묶음 이름을 바꿨다면 `ROWS` 도 같이 고친다.
  - 60일 동안 커밋이 없으면 GitHub 이 예약을 끄므로, 돌 때마다 예약을 다시 켠다.

## 미완성 작업
- Safari, Firefox, GitHub 앱에서는 확인하지 못했다.
- 자동으로 바뀌는 것은 기술 목록뿐이다. 그림 속 로고와 지구본의 화면, 프로젝트 이름은 직접 고쳐야 바뀐다.

## 다음 할 일
- 기술이 늘어 그림 속 로고도 바꿔야 하면 `tools/ship.mjs` 를 고치고 바뀐 그림을 먼저 보여 준다.
- 프로젝트가 늘면 화면 조각을 `tools/screens` 에 넣고 `ROWS` 와 README 의 이름 줄을 같이 고친다.

## 주의사항
- 사용자가 정한 것: 그림에 이름을 넣지 않는다. 그려 넣는 색은 남색, 파랑, 흰색만 쓴다. 밝은 화면에서도 같은 어두운 그림을 쓴다. 클라우드 기술이 맨 앞에 온다.
- 소개는 짧은 합니다체로, 하는 일은 명사로 끝나는 한 줄로 쓴다. "요즘은", "원래는", "~하는 편입니다" 같은 말은 쓰지 않는다.
- 글은 왼쪽 정렬로 배를 감싸고, 오른쪽에 빈 곳을 남기지 않는다.
- 개인 프로젝트는 설명 대신 실제 화면을 보여 준다. 글은 지구본 아래의 이름만 둔다. GitHub 은 `<small>` 을 지우므로 이름은 본문과 같은 14px 로 나온다. QUESTBOARD 는 비공개라 링크를 걸지 않는다.
- 그림을 크게 쓰지 않는다. 지구본은 배와 비슷한 크기(지름 208px)로 정했다.
- README 의 `stack:start` 와 `stack:end` 사이는 손으로 고치지 않는다. 기술은 원본에서 더하거나 뺀다.
- 로고 모양은 simple-icons(CC0)에서, AKS, EKS, gRPC 글자는 Inter 글꼴(OFL)에서 가져와 도형으로 바꿨다.
- 커밋 작성자는 AwesomeYelim 으로 한다. 회사 이메일을 쓰지 않는다.

## 관련 파일 경로
- `README.md`, `assets/ship.svg`, `assets/globe.svg`, `assets/globe-phone.svg`
- `tools/readme.mjs`, `.github/workflows/readme.yml`
- `tools/ship.mjs`, `tools/logos.json`, `tools/globe.mjs`, `tools/screens/`
- 기술 목록의 원본: resume-engine 의 `tools/data/portfolio.text.json`(`stackGroups`). 여기서 portfolio 의 `data/profile.web.json` 이 만들어지고, README 는 그 파일을 읽는다.
