import { Box, Divider, Rating, useMediaQuery, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { EReviewType } from "store/enums";
import {
  SentimentVerySatisfied,
  SentimentVeryDissatisfied,
  SentimentDissatisfied,
} from "@mui/icons-material";
import useTranslation from "shared/hooks/useTranslation";
import { BasicTypography } from "shared/ui/Typography";
import { IMAGES_API_URL } from "pages/main/ticket-section/performance/data/constants";

const ratingList = [
  { id: 1, name: EReviewType.Staff },
  { id: 2, name: EReviewType.Facilities },
  { id: 3, name: EReviewType.Cleanliness },
  { id: 4, name: EReviewType.Comfort },
  { id: 5, name: EReviewType.ValueForMoney },
  { id: 6, name: EReviewType.Location },
];

export const ReviewDetails = ({ data }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isLessThenSm = useMediaQuery(theme.breakpoints.down("sm"));
  const ratingSize = isLessThenSm ? "small" : "medium";
  const ratings = data?.ratings;
  const hasMedia = data?.media?.length > 0;
  const reviewContentSize = hasMedia ? 8 : 12;
  const updatedRating = (ratingList, ratings) => {
    return ratingList.map((item) => {
      const rating = ratings.find((r) => r.type === item.id);
      return { ...item, rating: rating ? rating.rating : null };
    });
  };

  const mergedRatings = updatedRating(ratingList, ratings);

  const ratingAverageColorSwitch = (rating) => {
    let colorByRating = "var(--mui-palette-info-700)";
    if (rating >= 6 && rating < 9) {
      colorByRating = "var(--mui-palette-warning-400)";
    } else if (rating < 6 && rating !== null) {
      colorByRating = "var(--mui-palette-error-600)";
    } else if (rating >= 9) {
      colorByRating = "var(--mui-palette-success-600)";
    }

    return colorByRating;
  };

  return (
    <Grid
      container
      spacing={2}
      sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" } }}
    >
      {hasMedia && (
        <Grid size={{ xs: 12, md: 10, lg: 4 }}>
          <Box
            sx={{
              m: { xs: 0, sm: 2 },
              "& img": { width: "100%", objectFit: "cover", borderRadius: 2 },
            }}
          >
            <img src={`${IMAGES_API_URL}/${data.media[0].media_path}`} />
          </Box>
        </Grid>
      )}

      <Grid
        display={"flex"}
        flexWrap={"wrap"}
        size={{ xs: 12, lg: reviewContentSize }}
      >
        {mergedRatings.map((item) => {
          const itemColor = ratingAverageColorSwitch(item?.rating);
          const ratingNumber = (item?.rating || item?.rating === 0) && (
            <b>{item?.rating}</b>
          );
          const noRatedText = item?.rating === null && (
            <BasicTypography title="Not Rated" fontSize={10} />
          );

          return (
            <Grid key={item.id} size={{ xs: 12, sm: 6, lg: 4 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <BasicTypography sx={{ "& b": { color: itemColor } }}>
                  {`${t(EReviewType[item.name])} `}
                  {ratingNumber}
                </BasicTypography>
                {noRatedText}
              </Box>

              <Rating
                value={Number(item.rating)}
                max={10}
                disabled={true}
                size={ratingSize}
              />
            </Grid>
          );
        })}
        <Divider sx={{ width: "100%", my: 2 }} />
        <Grid size={12} my={1}>
          <Box>
            <BasicTypography title="Positive" fontSize={18} fontWeight={500} />
            <Box sx={{ display: "flex", gap: 2 }}>
              <SentimentVerySatisfied color="success" />
              <BasicTypography title={data.positive_text} />
            </Box>
          </Box>
        </Grid>
        <Grid size={12} my={1}>
          <Box>
            <BasicTypography title="Negative" fontSize={18} fontWeight={500} />

            <Box sx={{ display: "flex", gap: 2 }}>
              <SentimentVeryDissatisfied color="error" />
              <BasicTypography title={data.negative_text} />
            </Box>
          </Box>
        </Grid>
        <Grid size={12} my={1}>
          <Box>
            <BasicTypography title="Overall" fontSize={18} fontWeight={500} />
            <Box sx={{ display: "flex", gap: 2 }}>
              <SentimentDissatisfied color="action" />
              <BasicTypography title={data.negative_text} />
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Grid>
  );
};
