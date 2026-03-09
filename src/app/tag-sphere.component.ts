import {
  Component, Input, OnDestroy, AfterViewInit,
  HostListener, ChangeDetectionStrategy, ChangeDetectorRef,
  inject, NgZone, PLATFORM_ID
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface TagItem {
  text: string;
  ox: number; oy: number; oz: number;
  px: number; py: number;
  opacity: number;
  scale: number;
  zIndex: number;
  colorIdx: number;
}

@Component({
  selector: 'app-tag-sphere',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sphere-wrap">
      <div
        class="sphere"
        (mousedown)="onMouseDown($event)"
        (touchstart)="onTouchStart($event)"
        [class.sphere--dragging]="isDragging"
      >
        @for (tag of items; track tag.text) {
          <span
            class="sphere-tag"
            [class.sphere-tag--c1]="tag.colorIdx === 0"
            [class.sphere-tag--c2]="tag.colorIdx === 1"
            [class.sphere-tag--c3]="tag.colorIdx === 2"
            [style.transform]="'translate(-50%,-50%) translate(' + tag.px + 'px,' + tag.py + 'px) scale(' + tag.scale + ')'"
            [style.opacity]="tag.opacity"
            [style.z-index]="tag.zIndex"
            [style.font-size.rem]="0.72 + tag.scale * 0.22"
          >{{ tag.text }}</span>
        }
      </div>
      <p class="sphere-hint">Потяни чтобы покрутить ↻</p>
    </div>
  `,
  styles: [`
    .sphere-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .sphere {
      position: relative;
      width: 420px;
      height: 420px;
      cursor: grab;
      user-select: none;

      &--dragging { cursor: grabbing; }
    }

    .sphere-tag {
      position: absolute;
      top: 50%;
      left: 50%;
      white-space: nowrap;
      padding: 4px 12px;
      border-radius: 100px;
      font-size: 0.82rem;
      font-weight: 600;
      pointer-events: none;
      transition: none;
      border: 1px solid transparent;
      letter-spacing: 0.01em;

      &--c1 {
        color: #8b5cf6;
        background: rgba(139, 92, 246, 0.1);
        border-color: rgba(139, 92, 246, 0.2);
      }
      &--c2 {
        color: #06b6d4;
        background: rgba(6, 182, 212, 0.1);
        border-color: rgba(6, 182, 212, 0.2);
      }
      &--c3 {
        color: #ec4899;
        background: rgba(236, 72, 153, 0.1);
        border-color: rgba(236, 72, 153, 0.2);
      }
    }

    .sphere-hint {
      font-size: 0.72rem;
      color: #44445a;
      letter-spacing: 0.05em;
      font-family: 'Space Mono', monospace;
    }

    @media (max-width: 480px) {
      .sphere { width: 300px; height: 300px; }
    }
  `]
})
export class TagSphereComponent implements AfterViewInit, OnDestroy {
  @Input() tags: string[] = [];

  items: TagItem[] = [];

  isDragging = false;

  private rotX = 0.3;
  private rotY = 0;
  private lastX = 0;
  private lastY = 0;
  private velX = 0;
  private velY = 0;
  private animId = 0;
  private radius = 170;

  private cdRef = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);
  private platformId = inject(PLATFORM_ID);

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.initItems();
    this.ngZone.runOutsideAngular(() => this.loop());
  }

  private initItems() {
    const n = this.tags.length;
    this.items = this.tags.map((text, i) => {
      // Fibonacci sphere for even distribution
      const phi = Math.acos(1 - 2 * (i + 0.5) / n);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        text,
        ox: Math.sin(phi) * Math.cos(theta),
        oy: Math.sin(phi) * Math.sin(theta),
        oz: Math.cos(phi),
        px: 0, py: 0,
        opacity: 1, scale: 1, zIndex: 0,
        colorIdx: i % 3
      };
    });
  }

  private loop() {
    if (!this.isDragging) {
      // Decay velocity after drag
      this.velX *= 0.96;
      this.velY *= 0.96;
      // Auto-rotation
      this.rotY += 0.006 + this.velX;
      this.rotX += 0.002 + this.velY;
    }
    this.project();
    this.cdRef.detectChanges();
    this.animId = requestAnimationFrame(() => this.loop());
  }

  private project() {
    const cosX = Math.cos(this.rotX), sinX = Math.sin(this.rotX);
    const cosY = Math.cos(this.rotY), sinY = Math.sin(this.rotY);
    const perspective = 600;

    for (const tag of this.items) {
      // Rotate around Y axis
      const x1 = tag.ox * cosY - tag.oz * sinY;
      const z1 = tag.ox * sinY + tag.oz * cosY;
      const y1 = tag.oy;
      // Rotate around X axis
      const y2 = y1 * cosX - z1 * sinX;
      const z2 = y1 * sinX + z1 * cosX;

      const depth = perspective / (perspective - z2 * this.radius);
      tag.px = x1 * this.radius * depth;
      tag.py = y2 * this.radius * depth;
      tag.scale = Math.max(0.5, depth);
      tag.opacity = Math.max(0.08, (z2 + 1) / 2);
      tag.zIndex = Math.round((z2 + 1) * 50);
    }
  }

  // ── Mouse ──────────────────────────────────────────────────
  onMouseDown(e: MouseEvent) {
    this.isDragging = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.velX = 0;
    this.velY = 0;
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.velX = dx * 0.004;
    this.velY = dy * 0.004;
    this.rotY += dx * 0.007;
    this.rotX += dy * 0.007;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  }

  @HostListener('document:mouseup')
  onMouseUp() { this.isDragging = false; }

  // ── Touch ──────────────────────────────────────────────────
  onTouchStart(e: TouchEvent) {
    if (e.touches.length !== 1) return;
    this.isDragging = true;
    this.lastX = e.touches[0].clientX;
    this.lastY = e.touches[0].clientY;
    this.velX = 0;
    this.velY = 0;
  }

  @HostListener('document:touchmove', ['$event'])
  onTouchMove(e: TouchEvent) {
    if (!this.isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - this.lastX;
    const dy = e.touches[0].clientY - this.lastY;
    this.velX = dx * 0.004;
    this.velY = dy * 0.004;
    this.rotY += dx * 0.007;
    this.rotX += dy * 0.007;
    this.lastX = e.touches[0].clientX;
    this.lastY = e.touches[0].clientY;
  }

  @HostListener('document:touchend')
  onTouchEnd() { this.isDragging = false; }

  ngOnDestroy() { cancelAnimationFrame(this.animId); }
}
