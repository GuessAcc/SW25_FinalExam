import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BANNERS_HOME1, HERO_SLIDES_HOME1 } from '../../data/store.data';
import { HeroSliderComponent } from '../../components/hero-slider/hero-slider';
import { ProductGridComponent } from '../../components/product-grid/product-grid';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, HeroSliderComponent, ProductGridComponent],
  templateUrl: './home.html',
})
export class HomeComponent {
  readonly slides = HERO_SLIDES_HOME1;
  readonly banners = BANNERS_HOME1;
}
