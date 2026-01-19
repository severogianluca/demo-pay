"use client";

import Circle from "@layouts/components/Circle";
import ImageFallback from "@layouts/components/ImageFallback";
import { gsap } from "@lib/gsap";
import { markdownify } from "@lib/utils/textConverter";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

const HomeBanner = ({ banner: bannerData, brands = [] }) => {
  const bannerRef = useRef(null);
  const bannerBgRef = useRef(null);
  const bannerContentRef = useRef(null);

  useEffect(() => {
    // Se manca qualcosa, non animiamo: meglio nessuna animazione che crash
    if (!bannerRef.current) return;

    const ctx = gsap.context(() => {
      const bannerEl = bannerRef.current;
      const bannerBgEl = bannerBgRef.current;
      const bannerContentEl = bannerContentRef.current;

      const headerEl = document.querySelector(".header");

      // Intro animation (qui va bene anche via selector)
      const tl = gsap.timeline();
      tl.fromTo(
        ".banner-title",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, delay: 0.5 }
      )
        .fromTo(
          ".banner-btn",
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5 },
          ">-0.4"
        )
        .fromTo(
          ".banner-img",
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5 },
          ">-0.5"
        );

      // Parallax: solo se abbiamo i nodi che servono
      if (!bannerBgEl || !bannerContentEl) return;

      const headerHeight =
        headerEl && headerEl.clientHeight ? headerEl.clientHeight : 0;

      const parallaxTl = gsap.timeline({
        ease: "none",
        scrollTrigger: {
          trigger: bannerEl,
          start: `top ${headerHeight}`,
          scrub: true,
        },
      });

      const bgH = bannerBgEl.offsetHeight || 0;
      const bannerH = bannerEl.offsetHeight || 0;

      // Evitiamo numeri strani se uno dei due è 0
      const position = (bannerH - bgH) * 0.4;

      parallaxTl
        .fromTo(bannerBgEl, { y: 0 }, { y: -position })
        .fromTo(bannerContentEl, { y: 0 }, { y: position }, "<")
        .fromTo(".banner-bg .circle", { y: 0 }, { y: position }, "<");
    }, bannerRef);

    return () => ctx.revert();
  }, []);

  if (!bannerData) return null;

  return (
    <section ref={bannerRef} className="section banner pt-0">
      <div className="container-xl">
        <div className="relative">
          <div
            ref={bannerBgRef}
            className="bg-theme banner-bg col-12 absolute left-0 top-0"
          >
            <Circle className="circle left-[10%] top-12" width={32} height={32} fill={false} />
            <Circle className="circle left-[2.5%] top-[29%]" width={85} height={85} />
            <Circle className="circle bottom-[48%] left-[22%]" width={20} height={20} />
            <Circle className="circle bottom-[37%] left-[15%]" width={47} height={47} fill={false} />
            <Circle className="circle bottom-[13%] left-[6%]" width={62} height={62} fill={false} />
            <Circle className="circle right-[12%] top-[15%]" width={20} height={20} />
            <Circle className="circle right-[2%] top-[30%]" width={73} height={73} fill={false} />
            <Circle className="circle right-[19%] top-[48%]" width={37} height={37} fill={false} />
            <Circle className="circle right-[33%] top-[54%]" width={20} height={20} />
            <Circle className="circle bottom-[20%] right-[3%]" width={65} height={65} />
          </div>

          <div className="row overflow-hidden rounded-2xl">
            <div className="col-12">
              <div className="row relative justify-center pb-10">
                <div
                  ref={bannerContentRef}
                  className="banner-content col-10 pb-10 pt-20 text-center"
                >
                  {markdownify(
                    bannerData.title,
                    "h1",
                    "mb-8 banner-title opacity-0"
                  )}

                  <div className="banner-btn opacity-0">
                    <Link className="btn btn-primary" href={bannerData.link?.href || "#"}>
                      {bannerData.link?.label || "Learn more"}
                    </Link>
                  </div>
                </div>

                <div className="col-10">
                  <ImageFallback
                    className="banner-img opacity-0"
                    src={bannerData.image}
                    width={1170}
                    height={666}
                    priority
                    alt=""
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="row border-y border-border py-5">
            <div className="animate from-right col-12">
              <Swiper
                loop
                slidesPerView={3}
                breakpoints={{ 992: { slidesPerView: 5 } }}
                spaceBetween={20}
                modules={[Autoplay]}
                autoplay={{ delay: 3000, disableOnInteraction: false }}
              >
                {brands.map((brand, index) => (
                  <SwiperSlide
                    className="h-20 cursor-pointer px-6 py-6 grayscale transition hover:grayscale-0 lg:px-10"
                    key={`brand-${index}`}
                  >
                    <div className="relative h-full">
                      <ImageFallback
                        className="object-contain"
                        src={brand}
                        sizes="100vw"
                        alt=""
                        fill
                        priority
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeBanner;
