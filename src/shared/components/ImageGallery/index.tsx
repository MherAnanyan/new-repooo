import { useState } from "react";
import { Box } from "@mui/material";
import Grid from "@mui/material/Grid2";

import ImageSlider from "./ImageSlider";
import SharedDialog from "shared/ui/Dialog";
import MediaImageWrapper from "../MediaImageWrapper";

import "./imageGallery.css";
import { IMAGES_API_URL } from "pages/main/ticket-section/performance/data/constants";

const ImageGallery = ({
  images,
  maxLength = 6,
}: {
  images: { name?: string; media_path: string }[];
  maxLength?: number;
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const openModal = (index) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
  };

  const imagesToShow = images?.slice(0, maxLength - 1);
  const lastShowItem = images?.[imagesToShow?.length];
  const leftImagesCount = images?.length - imagesToShow?.length;

  return (
    <>
      <Grid container spacing={2}>
        {imagesToShow?.map((item, index) => (
          <Grid key={index} gap={2} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <MediaImageWrapper>
              <img
                src={`${IMAGES_API_URL}/${item?.media_path}`}
                alt={`Thumbnail ${index}`}
                onClick={() => openModal(index)}
                className="grid-item"
              />
            </MediaImageWrapper>
          </Grid>
        ))}
        {images?.length > maxLength && (
          <>
            <Grid
              sx={{ position: "relative" }}
              gap={2}
              size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
            >
              <MediaImageWrapper>
                <>
                  <img
                    src={`${IMAGES_API_URL}/${lastShowItem?.media_path}`}
                    alt={`Thumbnail ${0}`}
                    onClick={() => openModal(0)}
                    className="grid-item"
                  />
                  <Box
                    sx={{
                      width: "100%",
                      height: "100%",
                      position: "absolute",
                      top: "0%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      zIndex: 10,
                    }}
                    className="more-photos"
                    onClick={() => openModal(0)}
                  >
                    +{leftImagesCount} photos
                  </Box>
                </>
              </MediaImageWrapper>
            </Grid>
          </>
        )}
      </Grid>
      <SharedDialog
        maxWidth="xl"
        open={isModalOpen}
        setOpen={setIsModalOpen}
        hasActions={false}
        textConfig={{ title: "Image Gallery" }}
      >
        <ImageSlider currentIndex={currentIndex} images={images} />
      </SharedDialog>
    </>
  );
};

export default ImageGallery;
