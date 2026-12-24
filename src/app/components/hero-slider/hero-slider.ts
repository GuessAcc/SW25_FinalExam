import { Component, Input, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HeroSlide } from '../../models/product.model';

@Component({
  selector: 'app-hero-slider',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section
      class="section-slide hero-slider"
      role="region"
      aria-label="Featured collections"
      aria-roledescription="carousel"
      (mouseenter)="pause()"
      (mouseleave)="resume()"
      (focusin)="pauseForFocus()"
      (focusout)="resumeAfterFocus($event)"
    >
      @for (slide of slides; track slide.image; let i = $index) {
        <div
          class="hero-slide"
          [class.active]="activeIndex() === i"
          [attr.aria-hidden]="activeIndex() !== i"
          [style.background-image]="'url(' + slide.image + ')'"
        >
          <div class="container h-full">
            <div class="flex-col-l-m h-full p-t-100 p-b-30 respon5">
              <div>
                <span class="ltext-101 cl2 respon2">
                  {{ slide.subtitle }}
                </span>
              </div>

              <div>
                <h2 class="ltext-201 cl2 p-t-19 p-b-43 respon1">
                  {{ slide.title }}
                </h2>
              </div>

              <div>
                <a
                  [routerLink]="slide.buttonLink"
                  [queryParams]="slide.category && slide.category !== 'all' ? { category: slide.category } : {}"
                  class="flex-c-m stext-101 cl0 size-101 bg1 bor1 hov-btn1 p-lr-15 trans-04"
                >
                  {{ slide.buttonText }}
                </a>
              </div>
            </div>
          </div>
        </div>
      }

      @if (slides.length > 1) {
        <button
          type="button"
          class="hero-arrow hero-arrow-prev"
          aria-label="Previous slide"
          (click)="prev()"
        >
          <i class="zmdi zmdi-caret-left"></i>
        </button>

        <button
          type="button"
          class="hero-arrow hero-arrow-next"
          aria-label="Next slide"
          (click)="next()"
        >
          <i class="zmdi zmdi-caret-right"></i>
        </button>

        <div class="hero-dots">
          @for (slide of slides; track slide.image; let i = $index) {
            <button
              type="button"
              class="hero-dot"
              [class.active]="activeIndex() === i"
              [attr.aria-label]="'Go to slide ' + (i + 1)"
              (click)="goTo(i)"
            ></button>
          }
        </div>
      }
    </section>
  `,
})
export class HeroSliderComponent implements OnInit, OnDestroy {
  @Input({ required: true }) slides: HeroSlide[] = [];

  readonly activeIndex = signal(0);
  private timer: ReturnType<typeof setInterval> | null = null;
  private pointerPaused = false;
  private focusPaused = false;
  private prefersReducedMotion = false;

  ngOnInit(): void {
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!this.prefersReducedMotion) this.startAutoplay();
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  next(): void {
    if (!this.slides.length) return;
    this.activeIndex.update((i) => (i + 1) % this.slides.length);
  }

  prev(): void {
    if (!this.slides.length) return;
    this.activeIndex.update((i) => (i - 1 + this.slides.length) % this.slides.length);
  }

  goTo(index: number): void {
    this.activeIndex.set(index);
  }

  pause(): void {
    this.pointerPaused = true;
  }

  resume(): void {
    this.pointerPaused = false;
  }

  pauseForFocus(): void {
    this.focusPaused = true;
  }

  resumeAfterFocus(event: FocusEvent): void {
    const container = event.currentTarget;
    const nextTarget = event.relatedTarget;
    if (container instanceof HTMLElement && nextTarget instanceof Node && container.contains(nextTarget)) {
      return;
    }
    this.focusPaused = false;
  }

  private startAutoplay(): void {
    this.stopAutoplay();
    this.timer = setInterval(() => {
      if (!this.pointerPaused && !this.focusPaused && this.slides.length > 1) {
        this.next();
      }
    }, 6000);
  }

  private stopAutoplay(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
