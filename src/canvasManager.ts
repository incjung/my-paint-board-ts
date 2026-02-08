// src/canvasManager.ts
//import { Canvas, PencilBrush, IEvent, TPointerEventInfo } from 'fabric';
import * as fabric from 'fabric';

export class CanvasManager {
    private canvas: Canvas;
    private penBrush: PencilBrush;
    // private eraserBrush: any; // 지우개 라이브러리 사용 시

    constructor(canvasId: string) {
        const canvasElement = document.getElementById(canvasId) as HTMLCanvasElement;
        
        this.canvas = new Canvas(canvasElement, {
            isDrawingMode: true,
            width: window.innerWidth,
            height: window.innerHeight,
            backgroundColor: 'white'
        });

        // 초기 펜 설정
        this.penBrush = new PencilBrush(this.canvas);
        this.penBrush.width = 3;
        this.penBrush.color = 'black';
        
        this.canvas.freeDrawingBrush = this.penBrush;

        this.initResizeListener();
        this.initZoomListener();
    }

    private initResizeListener(): void {
        window.addEventListener('resize', () => {
            this.canvas.setWidth(window.innerWidth);
            this.canvas.setHeight(window.innerHeight);
            this.canvas.renderAll();
        });
    }

    private initZoomListener(): void {
        this.canvas.on('mouse:wheel', (opt: TPointerEventInfo<WheelEvent>) => {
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

    public setMode(mode: 'pen' | 'eraser'): void {
        if (mode === 'eraser') {
            // 지우개 로직 (간단히 흰색 펜으로 구현 예시)
            // 실제 eraser-brush 사용 시에는 해당 인스턴스로 교체
            const eraser = new PencilBrush(this.canvas);
            eraser.width = 30;
            eraser.color = 'white';
            this.canvas.freeDrawingBrush = eraser;
        } else {
            this.canvas.freeDrawingBrush = this.penBrush;
        }
    }

    public clear(): void {
        this.canvas.clear();
        this.canvas.backgroundColor = 'white';
        this.canvas.renderAll();
    }
}
