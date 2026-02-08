# my-board-ts
Voice Pen Board는 Bun 런타임과 Electron, Fabric.js를 사용하여 만든 데스크탑 화이트보드 애플리케이션입니다. 무한 캔버스에서의 필기, 확대/축소, 그리고 음성 녹음 기능을 제공합니다.

## ✨ 주요 기능 (Features)
판서 기능: 펜(Pen)과 지우개(Eraser) 모드 지원

무한 캔버스: 마우스 휠을 이용한 자유로운 확대/축소 (Zoom In/Out)

음성 녹음: 시스템 마이크를 통한 WAV 포맷 음성 녹음

반응형 레이아웃: 윈도우 크기에 맞춰 자동으로 조절되는 전체 화면 캔버스

고성능 빌드: Bun의 빠른 번들러를 이용한 TypeScript 실시간 컴파일

## 🛠️ 사전 요구 사항 (Prerequisites)
이 프로젝트를 실행하기 위해서는 시스템에 Bun과 FFmpeg(녹음용)가 설치되어 있어야 합니다.

1. Bun 설치
Bash
# MacOS / Linux / WSL2
curl -fsSL https://bun.sh/install | bash
2. FFmpeg 설치 (Linux / WSL2 필수)
음성 녹음 라이브러리(node-record-lpcm16)가 시스템의 녹음 도구를 사용합니다.

Bash
sudo apt update
sudo apt install ffmpeg
(Windows의 경우 SoX를 설치하고 환경 변수에 등록해야 할 수 있습니다.)

## 🚀 설치 및 실행 (Installation & Run)
1. 프로젝트 클론 및 이동
Bash
git clone <YOUR_REPOSITORY_URL>
cd my-board-ts
2. 패키지 설치
npm 대신 bun을 사용하여 빠르게 의존성을 설치합니다.

Bash
bun install
3. 개발 모드 실행
TypeScript 소스코드를 자동으로 빌드하고 앱을 실행합니다.

Bash
bun start
src/main.ts와 src/renderer.ts가 dist/ 폴더로 자동 빌드된 후 실행됩니다.

## 📦 배포 파일 만들기 (Build for Distribution)
실제 사용자에게 배포할 수 있는 실행 파일(.exe, .AppImage, .dmg)을 만드는 방법입니다.

1. package.json 확인
scripts 항목에 dist 명령어가 있는지 확인하세요. 없다면 추가해야 합니다.

JSON
"scripts": {
  "build:main": "bun build ./src/main.ts --outfile ./dist/main.js --target node --external electron",
  "build:renderer": "bun build ./src/renderer.ts --outdir ./dist --target browser --external electron",
  "build": "bun run build:main && bun run build:renderer",
  "start": "bun run build && electron dist/main.js",
  "dist": "bun run build && electron-builder"  // 👈 이 줄 확인
}
2. 실행 파일 생성
아래 명령어를 입력하면 운영체제에 맞는 설치 파일이 생성됩니다.

Bash
bun run dist
빌드 결과물 위치: dist/ 폴더 (또는 release/ 폴더) 안에 생성됩니다.

Linux/WSL2: .AppImage 파일이 생성됩니다.

Windows: .exe 설치 파일이 생성됩니다.

## 📂 프로젝트 구조 (Project Structure)
Plaintext
my-board-ts/
├── dist/                # 빌드된 JS 파일들이 저장되는 곳 (자동 생성)
├── src/
│   ├── main.ts          # Electron 메인 프로세스 (시스템/녹음 제어)
│   └── renderer.ts      # 렌더러 프로세스 (Fabric.js 캔버스 로직)
├── index.html           # 앱의 UI 레이아웃
├── package.json         # 프로젝트 설정 및 스크립트
├── tsconfig.json        # TypeScript 설정
└── README.md            # 프로젝트 설명서
## ⚠️ 트러블슈팅 (Troubleshooting)
Q. Canvas is not defined 에러가 발생해요.

A. src/renderer.ts에서 import * as fabric from 'fabric'을 사용했는지 확인하세요.

Q. 녹음 버튼을 눌러도 반응이 없거나 에러가 나요.

A. 시스템에 ffmpeg가 설치되어 있는지 확인하세요 (ffmpeg -version). WSL2를 사용하는 경우 윈도우의 마이크가 WSL2로 연결되어 있어야 합니다.

Q. 펜이 그려지지 않아요.

A. bun start 명령어를 통해 최신 코드가 빌드(dist/)되었는지 확인하고, 개발자 도구(Ctrl+Shift+I)의 Console 탭에 에러가 없는지 확인하세요.

