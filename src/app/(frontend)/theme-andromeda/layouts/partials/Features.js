"use client";

import { useRef } from "react";
import FeatherIcon from "feather-icons-react/build/FeatherIcon";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";

import { markdownify } from "@lib/utils/textConverter";

const Features = ({ features }) => {
  const paginationRef = useRef(null);

  return (
    <section className="section">
      <div className="container text-center">
        <div className="animate">
          <p className="uppercase">{features?.sub_title}</p>
          {markdownify(features?.title, "h2", "mt-4 section-title")}
          {markdownify(features?.description, "p", "mt-10")}
        </div>

        <div className="animate from-right relative mt-10">
          <Swiper
            slidesPerView={1}
            modules={[Pagination]}
            pagination={{
              type: "bullets",
              el: paginationRef.current,
              clickable: true,
              dynamicBullets: true,
            }}
            onBeforeInit={(swiper) => {
              // collega il ref DOM alla pagination
              swiper.params.pagination.el = paginationRef.current;
            }}
            breakpoints={{
              768: { slidesPerView: 2 },
              1200: { slidesPerView: 3 },
            }}
          >
            {(features?.list || []).map((item, index) => (
              <SwiperSlide key={`feature-${index}`}>
                <div className="feature-card m-4 rounded-md border border-transparent px-7 py-16 shadow-[0px_4px_25px_rgba(0,0,0,.05)] transition-all duration-300 hover:border-[#ffece4] hover:shadow-none">
                  <div className="feature-card-icon inline-flex h-20 w-20 items-center justify-center rounded-md border border-[#fff7f3] text-primary">
                    <FeatherIcon icon={item?.icon} />
                  </div>

                  <h3 className="h4 mb-5 mt-6">{item?.title}</h3>
                  <p>{item?.content}</p>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <div className="relative mt-9 flex justify-center">
            <div className="pagination" ref={paginationRef} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
