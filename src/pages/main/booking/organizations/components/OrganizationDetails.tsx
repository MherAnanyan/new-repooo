import { Box } from "@mui/material";
import ValueLabel from "shared/components/ValueKey";
import { IOrganization } from "store/interface/organization";
import { OrganizationState } from "./OrganizationState";
import ImageSlider from "shared/components/ImageGallery/ImageSlider";
import { useState } from "react";
import SharedDialog from "shared/ui/Dialog";
import { BasicTypography } from "shared/ui/Typography";
import { IMAGES_API_URL } from "pages/main/ticket-section/performance/data/constants";

const OrganizationDetails = ({
  updateData,
}: {
  updateData: IOrganization | null;
}) => {
  const [currentIndex] = useState(0);
  const [isModalOpen, setModalOpen] = useState(false);
  const [imgSrc, setImage] = useState("");

  const onSlideClickCb = (slide) => {
    setImage(slide.media_path);
    setModalOpen(true);
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",

          justifyContent: "space-between",
          flexFlow: "wrap",
          gap: 1,
        }}
      >
        <BasicTypography variant="h6" title={updateData?.name} />
        <OrganizationState state={updateData?.state || 1} />
      </Box>
      <Box
        sx={{
          display: "flex",
          gap: { xs: 0, sm: 5 },
          mb: { xs: 0, sm: 5 },
          flexFlow: "wrap",
        }}
      >
        <ValueLabel label="Manager" value={updateData?.manager} />
        <ValueLabel
          label="Bank account number"
          value={updateData?.bankAccountNumber}
        />
      </Box>
      <ImageSlider
        height={400}
        currentIndex={currentIndex}
        images={[
          {
            name: "Tax Registration document",
            media_path: updateData?.taxRegistration || "",
          },
          {
            name: "Director document",
            media_path: updateData?.directorDocument || "",
          },
        ]}
        onSlideClickCb={onSlideClickCb}
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        fullWidth
        maxWidth="lg"
        textConfig={{
          title: "",
        }}
        fullScreen
        hasActions={false}
      >
        <Box
          sx={{
            mt: 2,
            "& img": {
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "cover",
            },
          }}
        >
          <img src={`${IMAGES_API_URL}/${imgSrc}`} />
        </Box>
      </SharedDialog>
    </>
  );
};

export default OrganizationDetails;
