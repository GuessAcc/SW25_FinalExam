import { Component } from '@angular/core';
import { STORE_INFO } from '../../data/store.data';

@Component({
  selector: 'app-about',
  standalone: true,
  template: `
    <!-- Title page -->
    <section class="bg-img1 txt-center p-lr-15 p-tb-92" style="background-image: url('images/bg-01.jpg');">
      <h2 class="ltext-105 cl0 txt-center">About</h2>
    </section>

    <!-- Content page -->
    <section class="bg0 p-t-75 p-b-120">
      <div class="container">
        <div class="row p-b-148">
          <div class="col-md-7 col-lg-8">
            <div class="p-t-7 p-r-85 p-r-15-lg p-r-0-md">
              <h3 class="mtext-111 cl2 p-b-16">Our Story</h3>

              <p class="stext-113 cl6 p-b-26">
                Coza Store began with a simple idea: modern everyday style should feel effortless, thoughtfully crafted, and accessible. From breathable cotton shirting and tailored trousers to timeless watches and footwear, every collection is curated around lasting comfort and clean silhouettes.
              </p>

              <p class="stext-113 cl6 p-b-26">
                We partner closely with trusted makers who care about fabric quality, stitching precision, and responsible production. Whether you are dressing for a busy weekday, a weekend getaway, or a seasonal refresh, our pieces are designed to mix and match seamlessly across your wardrobe.
              </p>

              <p class="stext-113 cl6 p-b-26">
                Any questions? Let us know in store at {{ storeInfo.address }} or call us on {{ storeInfo.phone }}.
              </p>
            </div>
          </div>

          <div class="col-11 col-md-5 col-lg-4 m-lr-auto">
            <div class="how-bor1">
              <div class="hov-img0">
                <img src="images/about-01.jpg" alt="Our Story" />
              </div>
            </div>
          </div>
        </div>

        <div class="row">
          <div class="order-md-2 col-md-7 col-lg-8 p-b-30">
            <div class="p-t-7 p-l-85 p-l-15-lg p-l-0-md">
              <h3 class="mtext-111 cl2 p-b-16">Our Mission</h3>

              <p class="stext-113 cl6 p-b-26">
                Our mission is to simplify personal style with dependable essentials that outlast fleeting trends. We believe in transparent pricing, responsive customer care, and building an online shopping experience that is fast, intuitive, and enjoyable on every device.
              </p>

              <div class="bor16 p-l-29 p-b-9 m-t-22">
                <p class="stext-114 cl6 p-r-40 p-b-11">
                  Creativity is just connecting things. When you ask creative people how they did something, they feel a little guilty because they didn't really do it, they just saw something. It seemed obvious to them after a while.
                </p>

                <span class="stext-111 cl8">- Steve Jobs</span>
              </div>
            </div>
          </div>

          <div class="order-md-1 col-11 col-md-5 col-lg-4 m-lr-auto p-b-30">
            <div class="how-bor2">
              <div class="hov-img0">
                <img src="images/about-02.jpg" alt="Our Mission" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AboutComponent {
  readonly storeInfo = STORE_INFO;
}
