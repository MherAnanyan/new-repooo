import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";

// Import Swiper styles
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";

import "./imageSlider.css";

// import required modules
import { FreeMode, Navigation, Thumbs } from "swiper/modules";
import { IMAGES_API_URL } from "pages/main/ticket-section/performance/data/constants";

const ImageSlider = ({
  currentIndex,
  images,
  height = 600,
  onSlideClickCb,
}: {
  currentIndex: number;
  images: { name?: string; media_path: string }[];
  height?: number;
  onSlideClickCb?: (slide: { name?: string; media_path: string }) => void;
}) => {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);

  return (
    <>
      <Swiper
        loop={true}
        spaceBetween={10}
        navigation={true}
        thumbs={{ swiper: thumbsSwiper }}
        modules={[FreeMode, Navigation, Thumbs]}
        className="mySwiper2"
        style={{ height }}
        initialSlide={currentIndex}
        slidesPerView={1}
        centeredSlides
      >
        {images.map((swiper, index) => {
          return (
            <SwiperSlide
              key={index}
              onClick={() => {
                onSlideClickCb?.(swiper);
              }}
            >
              <img src={`${IMAGES_API_URL}/${swiper.media_path}`} />
            </SwiperSlide>
          );
        })}
      </Swiper>
      <Swiper
        style={{
          maxHeight: "100px",
        }}
        onSwiper={setThumbsSwiper}
        loop={true}
        spaceBetween={10}
        slidesPerView={4}
        freeMode={true}
        watchSlidesProgress={true}
        modules={[FreeMode, Navigation, Thumbs]}
        className="mySwiper"
      >
        {images.map((swiper, index) => {
          return (
            <SwiperSlide className="swiperSlide_area" key={index}>
              <img src={`${IMAGES_API_URL}/${swiper.media_path}`} />
            </SwiperSlide>
          );
        })}
      </Swiper>
    </>
  );
};

export default ImageSlider;
