import { Box, CardMedia, Stack } from "@mui/material";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import {
  addSliderItem,
  editSliderItem,
  IEventSlideDetails,
  IEventSlideEntries,
  uploadSliderMedia,
} from "store/slices/slider";
import Grid from "@mui/material/Grid2";
import { useFormContext, useWatch } from "react-hook-form";
import { useCallback, useEffect, useMemo, useState } from "react";
import EntriesWrapper from "shared/components/EntriesWrapper";
import StyledSection from "shared/components/StyledSection";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import { selectCurrentLanguage, selectLanguages } from "store/slices/common";
import { useSelector } from "react-redux";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { ERequestStatus } from "store/enums";
import toast from "react-hot-toast";
import AlertDialog from "shared/components/alertDialog";
import FileInput, { IFile } from "shared/components/FileInput";
import useTranslation from "shared/hooks/useTranslation";
import { IMAGES_API_URL } from "../../performance/data/constants";

const MAX_VIDEO_SIZE_MB = 20;
const MAX_IMAGE_SIZE_MB = 3;

type FileTarget =
  | "mobile_media_path"
  | "desktop_media_path"
  | "tablet_media_path"
  | "video_media_path";

const AddEditSlide = ({
  item,
  onFinish,
}: {
  item: IEventSlideDetails | null;
  onFinish: () => void;
}) => {
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const [isLoading, setLoading] = useState(false);

  const { handleSubmit, control, reset, watch, setValue } = useFormContext();

  const currentLanguage = useSelector(selectCurrentLanguage);
  const languages = useSelector(selectLanguages);

  const {
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    closeSubmitConfirmationModalCb,
    getEntries,
  } = useEntries<IEventSlideEntries>({ onSubmit, handleSubmit, control });
  const uploaded_media = useWatch({
    control,
    name: "files",
  });
  const watchLang = useWatch({ control, name: "lang" });
  const mobile_media_pathMedia = watch("mobile_media_path");
  const desktop_media_pathMedia = watch("desktop_media_path");
  const tablet_media_pathMedia = watch("tablet_media_path");
  const video_media_path = watch("video_media_path");

  const isEdit = useMemo(() => {
    return !!item?.id;
  }, [item?.id]);

  async function onSubmit(formData) {
    setLoading(true);

    const notFilledEntries = getEntries.map((entry) => {
      if (!entry.title) {
        return {
          ...entry,
          title: "N/A",
          address: "N/A",
          description: "N/A",
          short_description: "N/A",
        };
      }
      return entry;
    });
    const requestData = {
      start_date: formData.start_date,
      entries: notFilledEntries,
      ...(formData.link ? { link: formData.link } : {}),
    };

    if (!isEdit) {
      addSlider({ ...requestData, order: 1 });
    } else {
      editSlider({ id: item?.id, requestData });
    }
  }

  const addSlider = async (data) => {
    const { meta, payload } = await dispatch(addSliderItem(data));

    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      onFinish();
      return;
    }

    await onMediaSubmit(payload.id);
    reset({});
    setLoading(false);
    onFinish();
    toast.success("Successfully Added");
  };

  async function onMediaSubmit(slide_id) {
    const formData = watch();
    const requestFormData = new FormData();
    console.log("formData", formData?.files);

    if (formData?.files?.mobile_media_path) {
      requestFormData.append(
        "mobile_media_path",
        formData.files?.mobile_media_path as File
      );
    }
    if (formData?.files?.desktop_media_path) {
      requestFormData.append(
        "desktop_media_path",
        formData.files?.desktop_media_path as File
      );
    }
    if (formData?.files?.tablet_media_path) {
      requestFormData.append(
        "tablet_media_path",
        formData.files?.tablet_media_path as File
      );
    }
    if (formData?.files?.video_media_path) {
      requestFormData.append(
        "video_media_path",
        formData.files?.video_media_path as File
      );
    }
    const requestData = {
      id: Number(slide_id),
      body: requestFormData,
    };

    const { meta } = await dispatch(uploadSliderMedia(requestData));

    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      return;
    } else {
      toast.success("Media uploaded successfully");
    }
  }

  const handleFileChange = ({
    files,
    target,
  }: {
    files: IFile[];
    target: string;
  }) => {
    const document = files?.[0]?.file;
    const fileType = document.type;

    const maxSizeMB = fileType.startsWith("video/")
      ? MAX_VIDEO_SIZE_MB
      : MAX_IMAGE_SIZE_MB;

    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (document.size > maxSizeBytes) {
      const actualSizeMB = (document.size / (1024 * 1024)).toFixed(2);
      toast.error(
        `The file "${document.name}" is too large: ${actualSizeMB}MB. Max allowed is ${maxSizeMB}MB.`
      );
      return;
    }
    if (document) {
      setValue(`files.${target as FileTarget}`, document);
      const reader = new FileReader();
      reader.readAsDataURL(document);
      return new Promise((resolve) => {
        reader.onloadend = () => {
          resolve(reader.result);
          setValue(target as FileTarget, reader.result as string);
        };
      });
    }
  };

  const editSlider = async ({ id, requestData }) => {
    const { meta } = await dispatch(editSliderItem({ id, body: requestData }));

    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      onFinish();
      return;
    }
    if (
      uploaded_media?.mobile_media_path ||
      uploaded_media?.desktop_media_path ||
      uploaded_media?.tablet_media_path ||
      uploaded_media?.video_media_path
    ) {
      await onMediaSubmit(id);
    }

    setLoading(false);
    reset({});
    onFinish();
    toast.success("Success");
  };

  const init = useCallback(() => {
    if (isEdit && item) {
      const entries = setEntriesForEdit(item.entries, languages);
      reset({
        link: item.link,
        mobile_media_path: item.mobile_media_path,
        desktop_media_path: item.desktop_media_path,
        tablet_media_path: item.tablet_media_path,
        video_media_path: item.video_media_path,
        entries,
        lang: currentLanguage,
      });
    }
  }, [isEdit, item, languages, reset, currentLanguage]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <>
      <Grid container spacing={2} mt={2}>
        <Grid size={{ xs: 12 }}>
          <Stack spacing={2} mb={2}>
            <Box>
              <FileInput
                buttonKey="Mobile slider image"
                onFileLoad={handleFileChange}
                name="mobile_media_path"
                rules={requiredRules}
                multiple={false}
              />
              {mobile_media_pathMedia && (
                <Box
                  sx={{
                    mt: 2,
                    "& img": {
                      maxWidth: "100%",
                      maxHeight: "100%",
                      objectFit: "contain",
                    },
                  }}
                >
                  {mobile_media_pathMedia.includes("base64") ? (
                    <CardMedia
                      component="img"
                      image={mobile_media_pathMedia}
                      alt={t("Mobile slider image number")}
                      height={150}
                    />
                  ) : (
                    <CardMedia
                      component="img"
                      image={`${IMAGES_API_URL}/${mobile_media_pathMedia}`}
                      alt={t("Mobile slider image number")}
                      height={150}
                    />
                  )}
                </Box>
              )}
            </Box>
            <Box>
              <FileInput
                buttonKey="Tablet slider image"
                onFileLoad={handleFileChange}
                name="tablet_media_path"
                rules={requiredRules}
                multiple={false}
              />
              {tablet_media_pathMedia && (
                <Box
                  sx={{
                    mt: 2,
                    height: 150,
                    "& img": {
                      maxWidth: "100%",
                      maxHeight: "100%",
                      objectFit: "contain",
                    },
                  }}
                >
                  {tablet_media_pathMedia.includes("base64") ? (
                    <CardMedia
                      component="img"
                      image={tablet_media_pathMedia}
                      alt="Tablet slide image number"
                      height={150}
                    />
                  ) : (
                    <CardMedia
                      component="img"
                      image={`${IMAGES_API_URL}/${tablet_media_pathMedia}`}
                      alt="Desktop slide image number"
                      height={150}
                    />
                  )}
                </Box>
              )}
            </Box>
            <Box>
              <FileInput
                buttonKey="Desktop slider image"
                onFileLoad={handleFileChange}
                name="desktop_media_path"
                rules={requiredRules}
                multiple={false}
              />
              {desktop_media_pathMedia && (
                <Box
                  sx={{
                    mt: 2,
                    height: 150,
                    "& img": {
                      maxWidth: "100%",
                      maxHeight: "100%",
                      objectFit: "contain",
                    },
                  }}
                >
                  {desktop_media_pathMedia.includes("base64") ? (
                    <CardMedia
                      component="img"
                      image={desktop_media_pathMedia}
                      alt="Desktop slide image number"
                      height={150}
                    />
                  ) : (
                    <CardMedia
                      component="img"
                      image={`${IMAGES_API_URL}/${desktop_media_pathMedia}`}
                      alt="Desktop slide image number"
                      height={150}
                    />
                  )}
                </Box>
              )}
            </Box>
            <Box>
              <FileInput
                buttonKey="Slider video"
                onFileLoad={handleFileChange}
                name="video_media_path"
                accept="mp4"
                multiple={false}
              />
              {video_media_path && (
                <Box
                  sx={{
                    mt: 2,
                    height: 150,
                    "& img": {
                      maxWidth: "100%",
                      maxHeight: "100%",
                      objectFit: "contain",
                    },
                  }}
                >
                  {video_media_path.includes("base64") ? (
                    <CardMedia
                      component="video"
                      src={video_media_path}
                      height={150}
                      controls
                    />
                  ) : (
                    <CardMedia
                      component="img"
                      image={`${IMAGES_API_URL}/${video_media_path}`}
                      alt="Video"
                      height={150}
                    />
                  )}
                </Box>
              )}
            </Box>
          </Stack>
        </Grid>
        <EntriesWrapper>
          <Grid container spacing={2}>
            <Grid size={{ xs: 6 }}>
              <InputField
                name={`entries.${watchLang}.title`}
                label={"Title"}
                listenToWatch
                rules={{ ...requiredCharacterLength }}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <InputField
                name={`entries.${watchLang}.address`}
                label={"Address"}
                listenToWatch
                rules={{
                  ...requiredCharacterLength,
                }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <InputField
                name={`entries.${watchLang}.description`}
                label={"Description"}
                listenToWatch
                multiline
                rules={{
                  ...requiredCharacterLength,
                  maxLength: {
                    value: 200,
                    message: "Maximum 200 characters",
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <InputField
                name={`entries.${watchLang}.short_description`}
                label="Short description"
                placeholder="short_desc_example"
                listenToWatch
                rules={{
                  ...requiredCharacterLength,
                  maxLength: {
                    value: 30,
                    message: "Maximum 30 characters",
                  },
                }}
              />
            </Grid>
          </Grid>
        </EntriesWrapper>
        <StyledSection sx={{ mt: 2, width: "100%" }} title="Details">
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <InputField
                name={"link"}
                label={"Slug"}
                requireFormatValidation={false}
                rules={
                  {
                    //TODO Open with url changes
                    // pattern: {
                    //   value: /^[a-zA-Z0-9-]+$/,
                    //   message: t("slug_validation_message"),
                    // },
                  }
                }
              />
            </Grid>
          </Grid>
        </StyledSection>
      </Grid>
      <AlertDialog
        variant="warning"
        open={isSubmitConfirmationModalOpen}
        setOpen={setSubmitConfirmationModalOpen}
        onSuccess={handleSubmit(onSubmit)}
        handleCloseCb={closeSubmitConfirmationModalCb}
        isLoading={isLoading}
        textConfig={{
          title: "Create property",
          description: undefined,
          messageTop: `There are unregistered languages :${notRegisteredLanguages}`,
          messageBottom:
            "Are you sure you want continue without filling all fields ?",
        }}
      />
      <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
        <ButtonLoader onClick={handleSubmit(onSubmit)} isLoading={isLoading}>
          <BasicTypography title="Save" variant="button" />
        </ButtonLoader>
      </Box>
    </>
  );
};

export default AddEditSlide;
