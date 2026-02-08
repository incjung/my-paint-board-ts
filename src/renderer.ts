// src/renderer.ts

// 1. ✅ Fabric 라이브러리를 통째로 가져옵니다 (가장 안전한 방법)
import * as fabric from 'fabric';

// 2. Electron IPC (브라우저 안전 모드)
const electron = (window as any).require('electron');
const { ipcRenderer } = electron;

class BoardApp {
    // 타입은 any로 처리하여 버전 충돌 방지
    public canvas: any;
    private penBrush: any;

  constructor() {
        const canvasEl = document.getElementById('c') as HTMLCanvasElement;
        
        // 1. 초기화 시 window 전체 크기 적용
        this.canvas = new fabric.Canvas(canvasEl, {
            isDrawingMode: true,
            width: window.innerWidth,   // 현재 창 너비
            height: window.innerHeight, // 현재 창 높이
            backgroundColor: 'white'
        });

        this.penBrush = new fabric.PencilBrush(this.canvas);
        this.penBrush.width = 5;
        this.penBrush.color = 'black';
        this.canvas.freeDrawingBrush = this.penBrush;

        // 2. 창 크기가 바뀔 때마다 캔버스 크기도 같이 변경 (핵심!)
        window.addEventListener('resize', () => {
            this.canvas.setDimensions({
                width: window.innerWidth,
                height: window.innerHeight
            });
            this.canvas.renderAll();
        });

        // 줌 기능
        this.canvas.on('mouse:wheel', (opt: any) => {
            const delta = opt.e.deltaY;
            let zoom = this.canvas.getZoom();
            zoom *= 0.999 ** delta;
            if (zoom > 20) zoom = 20;
            if (zoom < 0.1) zoom = 0.1;
            this.canvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
            opt.e.preventDefault();
            opt.e.stopPropagation();
        });
    }

    private handleResize() {
        window.addEventListener('resize', () => {
            // 이제 setWidth 함수가 정상적으로 존재할 것입니다.
            this.canvas.setWidth(window.innerWidth);
            this.canvas.setHeight(window.innerHeight);
            this.canvas.renderAll();
        });
    }

    private handleZoom() {
        this.canvas.on('mouse:wheel', (opt: any) => {
            const delta = opt.e.deltaY;
            let zoom = this.canvas.getZoom();
            zoom *= 0.999 ** delta;
            if (zoom > 20) zoom = 20;
            if (zoom < 0.1) zoom = 0.1;
            
            this.canvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
            opt.e.preventDefault();
            opt.e.stopPropagation();
        });
    }

    public setMode(mode: 'pen' | 'eraser') {
        this.canvas.isDrawingMode = true;
        if (mode === 'eraser') {
            // 지우개 생성
            const eraser = new fabric.PencilBrush(this.canvas);
            eraser.width = 30;
            eraser.color = 'white'; 
            this.canvas.freeDrawingBrush = eraser;
        } else {
            this.canvas.freeDrawingBrush = this.penBrush;
        }
    }

    public clear() {
        this.canvas.clear();
        this.canvas.backgroundColor = 'white';
        this.canvas.renderAll();
    }
}

// 앱 실행
const app = new BoardApp();

// 버튼 이벤트 연결
const penBtn = document.getElementById('penBtn') as HTMLButtonElement;
const eraserBtn = document.getElementById('eraserBtn') as HTMLButtonElement;
const clearBtn = document.getElementById('clearBtn') as HTMLButtonElement;
const recBtn = document.getElementById('recBtn') as HTMLButtonElement;

const saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
const loadBtn = document.getElementById('loadBtn') as HTMLButtonElement;

penBtn.onclick = () => { app.setMode('pen'); setActive(penBtn); };
eraserBtn.onclick = () => { app.setMode('eraser'); setActive(eraserBtn); };
clearBtn.onclick = () => { if(confirm('모두 지울까요?')) app.clear(); };

saveBtn.onclick = () => {
    // 캔버스 내용을 JSON 객체로 변환 후 문자열로 직렬화
    const json = JSON.stringify(app.canvas.toJSON());
    
    // 메인 프로세스로 전송
    ipcRenderer.send('save-file', json);
};

loadBtn.onclick = () => {
    // 메인 프로세스에 "파일 열어줘" 요청
    ipcRenderer.send('load-file');
};

ipcRenderer.on('file-loaded', async (event: any, jsonString: string) => {
    // 기존 그림 지우기 (선택 사항)
    app.canvas.clear();
    
    // JSON 데이터를 캔버스에 로드 (Fabric v6+는 비동기 함수입니다)
    await app.canvas.loadFromJSON(JSON.parse(jsonString));
    
    // 렌더링 갱신
    app.canvas.renderAll();
    console.log('캔버스 로드 완료!');
});


let isRecording = false;
recBtn.onclick = () => {
    isRecording = !isRecording;
    if(isRecording) {
        recBtn.innerText = "⏹️ 중단";
        recBtn.style.color = "red";
        ipcRenderer.send('record:start');
    } else {
        recBtn.innerText = "🎙️ 녹음";
        recBtn.style.color = "black";
        ipcRenderer.send('record:stop');
    }
};

function setActive(btn: HTMLButtonElement) {
    [penBtn, eraserBtn].forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}
