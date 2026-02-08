import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// ESM 환경에서 __dirname 설정
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      // 보안을 위해 노드 통합은 끄고 프리로드 스크립트 사용을 권장하지만, 
      // 초기 단계이므로 빠른 테스트를 위해 아래와 같이 설정합니다.
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../index.html'));
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});


// 💾 저장 요청 처리
ipcMain.on('save-file', async (event, data) => {
  const { filePath } = await dialog.showSaveDialog({
    title: '파일 저장',
    defaultPath: 'my-drawing.json',
    filters: [{ name: 'JSON Files', extensions: ['json'] }]
  });

  if (filePath) {
    fs.writeFileSync(filePath, data); // 파일 쓰기
    console.log('파일 저장 완료:', filePath);
  }
});

// 📂 불러오기 요청 처리
ipcMain.on('load-file', async (event) => {
  const { filePaths } = await dialog.showOpenDialog({
    title: '파일 열기',
    filters: [{ name: 'JSON Files', extensions: ['json'] }],
    properties: ['openFile']
  });

  if (filePaths && filePaths.length > 0) {
    const content = fs.readFileSync(filePaths[0], 'utf-8'); // 파일 읽기
    // 읽은 내용을 렌더러(화면)로 전송
    event.sender.send('file-loaded', content);
    console.log('파일을 불러왔습니다:', filePaths[0]);
  }
});


// 여기에 나중에 '녹음 시작/중지' IPC 핸들러를 추가할 예정입니다.
