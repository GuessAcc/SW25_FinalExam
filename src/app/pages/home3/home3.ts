import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BANNERS_HOME1, HERO_SLIDES_HOME3 } from '../../data/store.data';
import { HeroSliderComponent } from '../../components/hero-slider/hero-slider';
import { ProductGridComponent } from '../../components/product-grid/product-grid';

@Component({
  selector: 'app-home3',
  standalone: true,
  imports: [CommonModule, RouterLink, HeroSliderComponent, ProductGridComponent],
  template: `
    <app-hero-slider [slides]="slides" />

    <div class="sec-banner bg0 p-t-95 p-b-55">
      <div class="container">
        <div class="row">
          @for (banner of banners; track banner.title; let i = $index) {
            <div class="p-b-30 m-lr-auto" [ngClass]="i < 2 ? 'col-md-6' : 'col-md-6 col-lg-4'">
              <div class="block1 wrap-pic-w">
                <img [src]="banner.image" [alt]="banner.title" />

                <a
                  routerLink="/product"
                  [queryParams]="{ category: banner.category }"
                  class="block1-txt ab-t-l s-full flex-col-l-sb p-lr-38 p-tb-34 trans-03 respon3"
                >
                  <div class="block1-txt-child1 flex-col-l">
                    <span class="block1-name ltext-102 trans-04 p-b-8">{{ banner.title }}</span>
                    <span class="block1-info stext-102 trans-04">{{ banner.subtitle }}</span>
                  </div>
                  <div class="block1-txt-child2 p-b-4 trans-05">
                    <div class="block1-link stext-101 cl0 trans-09">{{ banner.cta }}</div>
                  </div>
                </a>
              </div>
            </div>
          }
        </div>
      </div>
    </div>

    <app-product-grid [showHeading]="true" [pageSize]="8" />
  `,
})
export class Home3Component {
  readonly slides = HERO_SLIDES_HOME3;
  readonly banners = BANNERS_HOME1;
}
