import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UiService } from '../../services/ui.service';
import { GALLERY_IMAGES, STORE_INFO } from '../../data/store.data';

@Component({
  selector: 'app-sidebar-drawer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './sidebar-drawer.html',
})
export class SidebarDrawerComponent {
  readonly ui = inject(UiService);
  readonly gallery = GALLERY_IMAGES;
  readonly storeInfo = STORE_INFO;
}
