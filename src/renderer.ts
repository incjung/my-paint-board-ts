// src/renderer.ts
import * as fabric from 'fabric';

const electron = (window as any).require('electron');
const { ipcRenderer } = electron;

class BoardApp {
    public canvas: any;
    private penBrush: any;
    
    // 패닝 상태 변수
    private isPanning: boolean = false;
    private lastPosX: number = 0;
    private lastPosY: number = 0;
    private currentMode: 'pen' | 'eraser' | 'pan' = 'pen';

    constructor() {
        const canvasEl = document.getElementById('c') as HTMLCanvasElement;
        
        // 1. 초기화 시 크기 지정
        this.canvas = new fabric.Canvas(canvasEl, {
            isDrawingMode: true,
            width: window.innerWidth,
            height: window.innerHeight,
            backgroundColor: 'white',
            selection: false
        });

        // 2. 리사이즈 시 setDimensions 사용 (매우 중요!)
        // 생성자 안에서 한 번 더 확실하게 호출
        this.canvas.setDimensions({
             width: window.innerWidth,
             height: window.innerHeight
        });

        this.penBrush = new fabric.PencilBrush(this.canvas);
        this.penBrush.width = 5;
        this.penBrush.color = 'black';
        this.canvas.freeDrawingBrush = this.penBrush;

        this.handleResize();
        this.handleZoom();
        this.handlePan();
    }

    // ✅ [수정 1] 리사이즈 로직 교체
    private handleResize() {
        window.addEventListener('resize', () => {
            // setWidth/Height 대신 setDimensions 사용
            this.canvas.setDimensions({
                width: window.innerWidth,
                height: window.innerHeight
            });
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

    // ✅ [수정 2] 패닝 로직 개선 (그리기 방지)
    private handlePan() {
        this.canvas.on('mouse:down', (opt: any) => {
            const evt = opt.e;
            // 이동 모드이거나 Alt키를 눌렀을 때
            if (this.currentMode === 'pan' || evt.altKey) { 
                this.isPanning = true;
                this.canvas.selection = false;
                // ⭐ 핵심: 이동 중에는 그림 그려지는 것을 막아야 함!
                this.canvas.isDrawingMode = false; 
                this.lastPosX = evt.clientX;
                this.lastPosY = evt.clientY;
            }
        });

        this.canvas.on('mouse:move', (opt: any) => {
            if (this.isPanning && opt.e) {
                const e = opt.e;
                const vpt = this.canvas.viewportTransform;
                vpt[4] += e.clientX - this.lastPosX;
                vpt[5] += e.clientY - this.lastPosY;
                this.canvas.requestRenderAll();
                this.lastPosX = e.clientX;
                this.lastPosY = e.clientY;
            }
        });

        this.canvas.on('mouse:up', () => {
            // 이동이 끝나면 좌표 보정
            this.canvas.setViewportTransform(this.canvas.viewportTransform);
            this.isPanning = false;

            // ⭐ 핵심: 이동이 끝나면 원래 모드에 따라 그리기 모드 복구
            if (this.currentMode === 'pen' || this.currentMode === 'eraser') {
                this.canvas.isDrawingMode = true;
            }
        });
    }

    public setMode(mode: 'pen' | 'eraser' | 'pan') {
        this.currentMode = mode;

        if (mode === 'pan') {
            this.canvas.isDrawingMode = false;
            this.canvas.defaultCursor = 'grab';
            this.canvas.hoverCursor = 'grab';
        } else {
            this.canvas.isDrawingMode = true;
            this.canvas.defaultCursor = 'default';
            this.canvas.hoverCursor = 'move'; // 펜 모드일 때 커서 모양
            
            if (mode === 'eraser') {
                const eraser = new fabric.PencilBrush(this.canvas);
                eraser.width = 30;
                eraser.color = 'white';
                this.canvas.freeDrawingBrush = eraser;
            } else {
                this.canvas.freeDrawingBrush = this.penBrush;
            }
        }
    }

    public clear() {
        this.canvas.clear();
        this.canvas.backgroundColor = 'white';
        this.canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
        this.canvas.renderAll();
    }
}

// --- 실행 로직 ---
const app = new BoardApp();

// HTML 요소 가져오기 (없을 경우를 대비해 ? 옵셔널 체이닝 사용 추천)
const penBtn = document.getElementById('penBtn') as HTMLButtonElement;
const eraserBtn = document.getElementById('eraserBtn') as HTMLButtonElement;
const handBtn = document.getElementById('handBtn') as HTMLButtonElement;
const clearBtn = document.getElementById('clearBtn') as HTMLButtonElement;
const recBtn = document.getElementById('recBtn') as HTMLButtonElement;

// 버튼 이벤트 연결
// 요소가 확실히 존재한다고 가정하고 그대로 둡니다.
penBtn.onclick = () => { app.setMode('pen'); setActive(penBtn); };
eraserBtn.onclick = () => { app.setMode('eraser'); setActive(eraserBtn); };
handBtn.onclick = () => { app.setMode('pan'); setActive(handBtn); };
clearBtn.onclick = () => { if(confirm('모두 지우고 위치를 초기화할까요?')) app.clear(); };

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
    [penBtn, eraserBtn, handBtn].forEach(b => b?.classList.remove('active'));
    btn.classList.add('active');
}
