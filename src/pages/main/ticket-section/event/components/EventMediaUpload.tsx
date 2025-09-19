import DoDisturbOnIcon from "@mui/icons-material/DoDisturbOn";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ButtonLoader from "shared/ui/ButtonLoader";
import { ELocalStorage, ERequestStatus } from "store/enums";
import { IPropertyMedia } from "store/interface/property";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  deletePropertyImages,
  getPropertyById,
  uploadPropertyMedia,
} from "store/slices/property";
import {
  deleteUnitImages,
  getUnitById,
  uploadUnitMedia,
} from "store/slices/unit";

import {
  AddPhotoAlternate,
  Image,
  InsertPhoto,
  StayPrimaryPortrait,
  PlayArrow,
} from "@mui/icons-material";
import { max_file_size } from "resources/index";
import FileInput, { IFile } from "shared/components/FileInput";
import MediaImageWrapper from "shared/components/MediaImageWrapper";
import StyledSection from "shared/components/StyledSection";
import useToast from "shared/hooks/useToast";
import SharedDialog from "shared/ui/Dialog";
import { BasicTypography } from "shared/ui/Typography";
import {
  deleteEventImages,
  deleteExternalEventImages,
  getEventById,
  getExternalEventById,
  uploadEventMedia,
  uploadExternalEventMedia,
} from "store/slices/event";
import { EEventMediaType } from "../data/constants";
import { IMAGES_API_URL } from "../../performance/data/constants";
import { renameFile } from "shared/helpers";

const MAX_IMAGE_SIZE_MB = 3;
const MAX_VIDEO_SIZE_MB = 20;
export interface IMediaFileType extends IFile {
  media_type: EEventMediaType;
}

interface IUnitMediaFormValues {
  media: IPropertyMedia[];
  files: IMediaFileType[];
  name?: string;
  title?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  meta_data: any;
}

interface IImageType {
  media_type: EEventMediaType;
  title: string;
  ratio: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: any;
}

const ImageTypes: IImageType[] = [
  {
    media_type: EEventMediaType.BannerWeb,
    title: "Banner Web",
    ratio: "1200x800",
    icon: Image,
  },
  {
    media_type: EEventMediaType.Tablet,
    title: "Tablet Image",
    ratio: "1200x800",
    icon: StayPrimaryPortrait,
  },
  {
    media_type: EEventMediaType.Main,
    title: "List Image",
    ratio: "1200x800",
    icon: InsertPhoto,
  },
  {
    media_type: EEventMediaType.Extra,
    title: "Extra Image",
    ratio: "1200x800",
    icon: AddPhotoAlternate,
  },
  {
    media_type: EEventMediaType.Video,
    title: "Video Preview",
    ratio: "1200x800",
    icon: PlayArrow,
  },
];

const Loader = () => {
  return (
    <Stack spacing={1} sx={{ display: "flex", flexDirection: "row" }}>
      <Skeleton animation="wave" height={200} width={320} />
      <Skeleton animation="wave" height={200} width={320} />
      <Skeleton animation="wave" height={200} width={320} />
      <Skeleton animation="wave" height={200} width={320} />
      <Skeleton animation="wave" height={200} width={320} />
    </Stack>
  );
};

const max_one_image_types = [
  EEventMediaType.Main,
  EEventMediaType.BannerWeb,
  EEventMediaType.Tablet,
];

const EventMediaUpload = () => {
  const { toastSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const unitId = location?.state?.unitId;
  const propertyId = location?.state?.propertyId;
  const event_id = location?.state?.event_id;
  const external_event_id = location?.state?.external_event_id;
  const languages = useSelector(selectLanguages);
  const isLoading = useSelector(selectButtonLoadingState);

  const methods = useForm<IUnitMediaFormValues>({
    defaultValues: { media: [], files: [], name: "", title: "", meta_data: [] },
  });
  const { watch, setValue, control, reset, getValues } = methods;
  const [typeDialogOpen, setTypeDialogOpen] = useState(false);
  const [selectedImageType, setSelectedImageType] =
    useState<EEventMediaType | null>(null);

  const selectedMediaFormat = useMemo(() => {
    return selectedImageType === EEventMediaType.Video
      ? ".mp4"
      : ".jpeg, .png, .jpg, .webp";
  }, [selectedImageType]);

  const inputRef = useRef<HTMLInputElement>(null);
  const [idsToDelete, setIdsToDelete] = useState<number[] | []>([]);
  const [loading, setLoading] = useState(false);
  const name = getValues("name") || getValues("title");

  const media = useWatch({
    control,
    name: "media",
  });

  const dispatch = useAsyncDispatch();

  const handleFileChange = async ({ files }) => {
    const allowedExtensions = [".jpeg", ".png", ".jpg", ".webp", ".mp4"];
    const invalidFiles = files.filter((file) => {
      const fileName = file.file.name.toLowerCase();
      return !allowedExtensions.some((ext) => fileName.endsWith(ext));
    });

    if (invalidFiles.length > 0) {
      toast.error(
        "Only specific files are allowed (.jpeg, .png, .jpg, .webp, .mp4)"
      );
      return;
    }

    // ✅ Max size check
    for (const file of files) {
      const isVideo = file.file.type.startsWith("video/");
      const maxSizeMB = isVideo ? MAX_VIDEO_SIZE_MB : MAX_IMAGE_SIZE_MB;
      const maxSizeBytes = maxSizeMB * 1024 * 1024;

      if (file.file.size > maxSizeBytes) {
        const actualSizeMB = (file.file.size / (1024 * 1024)).toFixed(2);
        toast.error(
          `The file "${file.file.name}" is too large: ${actualSizeMB}MB. Max allowed is ${maxSizeMB}MB.`
        );
        setSelectedImageType(null);

        return;
      }
    }

    const oldImages = watch("media") || [];
    const oldFiles = watch("files") || [];
    const metaData = watch("meta_data") || [];

    const must_be_replaced = max_one_image_types.includes(
      selectedImageType as EEventMediaType
    );

    if (must_be_replaced) {
      const imageToRemove = oldImages?.find(
        (img) => img.media_type === selectedImageType && img.id
      );

      if (imageToRemove?.id) {
        setIdsToDelete((prev) => [...prev, imageToRemove.id as number]);
      }
    }

    // Convert files to base64 images
    const allNewImages = await Promise.all(
      files.map((file) => {
        const reader = new FileReader();
        return new Promise((resolve) => {
          reader.onloadend = () => {
            const ext = file.file.name.split(".").pop();
            const newName = `${Date.now()}_${selectedImageType}.${ext}`;
            resolve({
              media_path: reader.result,
              name: newName,
              media_type: selectedImageType,
            });
          };
          reader.readAsDataURL(file.file);
        });
      })
    );

    // If must replace, remove old image/file with this type
    const updatedImages = must_be_replaced
      ? oldImages.filter((img) => img.media_type !== selectedImageType)
      : [...oldImages];

    const updatedFiles = must_be_replaced
      ? oldFiles.filter((f) => f.media_type !== selectedImageType)
      : [...oldFiles];

    const updatedMetaData = must_be_replaced
      ? metaData.filter((m) => m.media_type !== selectedImageType)
      : [...metaData];

    // Add new image + file only if it's not already present
    allNewImages.forEach((img, index) => {
      const file_container = files[index];

      const fileExists = updatedFiles.some(
        (f) => f.file.name === file_container.file.name
      );

      const new_name = `event_${event_id}#${selectedImageType}#`;
      const { file, extension } = renameFile(file_container.file, new_name);

      if (!fileExists) {
        updatedFiles.push({
          file,
          id: file_container.id,
          media_type: selectedImageType || EEventMediaType.Main,
        });

        updatedMetaData.push({
          media_type: selectedImageType,
          file_name: `${new_name}${extension}`,
        });
      }

      updatedImages.push(img); // safe to push because we filtered earlier
    });

    setValue("media", updatedImages);
    setValue("files", updatedFiles);
    setValue("meta_data", updatedMetaData);
    setSelectedImageType(null);
  };

  const removeNewImages = useCallback(
    (file) => {
      const filteredImages = watch("media").filter(
        (img) => img.name !== file?.name
      );
      setValue("media", filteredImages);
      const filteredFiles = watch("files").filter(
        (f) => f.file.name !== file?.name
      );
      setValue("files", filteredFiles);
    },
    [setValue, watch]
  );

  const removeMediaFile = (id: number) => {
    const currentMedia = getValues("media") as IPropertyMedia[];
    const updatedMedia = currentMedia.filter((img) => img.id !== id);
    setValue("media", updatedMedia);
  };

  const addIdToDelete = (id) => {
    setIdsToDelete((prev) => [...prev, id]);
  };

  const handleDeleteClick = (file: IPropertyMedia) => {
    if (file.id) {
      addIdToDelete(file.id);
      removeMediaFile(file.id);
    } else {
      removeNewImages(file);
    }
  };

  const deleteMediaHandler = async (deleteAction) => {
    const mediaIdsQuery = new URLSearchParams({
      ids: idsToDelete?.toString(),
    }).toString();
    const res = await dispatch(deleteAction(mediaIdsQuery));
    if (res.meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }
    toastSuccess("Media deleted successfully!");
    setIdsToDelete([]);
  };

  const removeSavedImage = async () => {
    dispatch(setButtonLoading(true));

    if (unitId) {
      await deleteMediaHandler(deleteUnitImages);
    } else if (propertyId) {
      await deleteMediaHandler(deletePropertyImages);
    } else if (event_id) {
      await deleteMediaHandler(deleteEventImages);
    } else if (external_event_id) {
      await deleteMediaHandler(deleteExternalEventImages);
    }

    navigate(-1);
    dispatch(setButtonLoading(false));
  };

  const onMediaSubmit = async () => {
    dispatch(setButtonLoading(true));
    const formData = watch();
    const filesFormData = new FormData();
    const fileSize = formData?.files.reduce((acc, curr) => {
      acc += curr.file.size;
      return acc;
    }, 0);

    if (fileSize > max_file_size) {
      dispatch(setButtonLoading(false));
      toast.error("Try files less than 10mb");
      return;
    }
    if (formData?.files?.length) {
      formData.files.forEach((item) => {
        filesFormData.append(`files`, item.file as File);
      });

      if (formData.meta_data?.length) {
        filesFormData.append("meta_data", JSON.stringify(formData.meta_data));
      }
      let res;
      if (unitId) {
        res = await dispatch(
          uploadUnitMedia({ id: Number(unitId), body: filesFormData })
        );
      } else if (propertyId) {
        res = await dispatch(
          uploadPropertyMedia({ id: Number(propertyId), body: filesFormData })
        );
      } else if (event_id) {
        res = await dispatch(
          uploadEventMedia({ id: Number(event_id), body: filesFormData })
        );
      } else if (external_event_id) {
        res = await dispatch(
          uploadExternalEventMedia({
            id: Number(external_event_id),
            body: filesFormData,
          })
        );
      }

      if (res?.meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      } else {
        toastSuccess("Media uploaded successfully");
      }
    }

    if (idsToDelete?.length > 0) {
      removeSavedImage();
      return;
    }

    navigate(-1);
    dispatch(setButtonLoading(false));
  };

  const handleOpenTypeDialog = () => {
    setTypeDialogOpen(true);
  };

  const handleSelectImageType = (image_type) => {
    setSelectedImageType(image_type);
  };

  const fetchAndReset = useCallback(
    async (fetchFunction, id) => {
      const { meta, payload } = await dispatch(fetchFunction(id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }

      const typedPayload = payload;
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);

      const langId = languages.find(
        (l) => l.id === Number(currentLanguage)
      )?.id;
      const contentName = external_event_id
        ? typedPayload?.name[currentLanguage || 1]
        : typedPayload?.entries.find((entry) => entry.language_id === langId)
            ?.name;
      const contentTitle = external_event_id
        ? typedPayload?.name[currentLanguage || 1]
        : typedPayload?.entries.find((entry) => entry.language_id === langId)
            ?.title;

      reset({
        media: typedPayload?.media,
        files: [],
        name: contentName,
        title: contentTitle,
      });
    },
    [dispatch, external_event_id, languages, reset]
  );

  const init = useCallback(async () => {
    setLoading(true);
    if (languages?.length) {
      if (unitId) {
        await fetchAndReset(getUnitById, unitId);
      } else if (propertyId) {
        await fetchAndReset(getPropertyById, propertyId);
      } else if (event_id) {
        await fetchAndReset(getEventById, event_id);
      } else if (external_event_id) {
        await fetchAndReset(getExternalEventById, external_event_id);
      }
    }
    setLoading(false);
  }, [
    languages?.length,
    unitId,
    propertyId,
    event_id,
    external_event_id,
    fetchAndReset,
  ]);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (selectedImageType) {
      inputRef?.current?.click();
    }
  }, [selectedImageType]);

  return (
    <FormProvider {...methods}>
      <BasicTypography title={name} variant="h4" />
      <StyledSection title="Media">
        <Box>
          <ButtonLoader onClick={handleOpenTypeDialog}>
            <Typography> Upload Images</Typography>
          </ButtonLoader>
          <Box sx={{ display: "none" }}>
            <FileInput
              ext_ref={inputRef}
              autoRemove
              buttonKey="Upload images"
              onFileLoad={handleFileChange}
              multiple
              name="gallery"
              accept={selectedMediaFormat}
            />
          </Box>
        </Box>
        <Box
          sx={{
            mt: 4,
            display: "grid",
            gridTemplateColumns: { sx: "repeat(1)", md: "repeat(4, 1fr)" },
            gap: 2,
            gridTemplateRows: `repeat(${Math.ceil(media?.length / 4)}, 200px)`,
            placeItems: "center",
            "& img": {
              maxWidth: "100%",
              objectFit: "contain",
              maxHeight: "100%",
              borderRadius: 1,
            },
          }}
        >
          {loading ? (
            <Loader />
          ) : (
            media?.map((file, index) => {
              const isNewUploaded = !file?.id;
              const mediaUrl = isNewUploaded
                ? file.media_path
                : `${IMAGES_API_URL}/${file.media_path}`;

              const media_type =
                file?.media_type ||
                Number(file.name?.split(".")[0].split("_")[1]);
              const actual_image_type = ImageTypes.find(
                (i) => i.media_type === media_type
              );

              return (
                <Box sx={{ position: "relative" }} key={index}>
                  <IconButton
                    sx={{
                      position: "absolute",
                      right: -20,
                      top: -20,
                      zIndex: 10,
                    }}
                    onClick={() => handleDeleteClick(file)}
                  >
                    <DoDisturbOnIcon color="error" />
                  </IconButton>
                  <MediaImageWrapper>
                    <Box>
                      <Box
                        sx={{
                          position: "absolute",
                          top: 10,
                          backgroundColor: "#000000b5",
                          padding: 2,
                        }}
                      >
                        <Typography variant="h6">
                          {actual_image_type?.title}
                        </Typography>
                      </Box>
                      <img src={mediaUrl} alt={`image_${index}`} />
                    </Box>
                  </MediaImageWrapper>
                </Box>
              );
            })
          )}
        </Box>
      </StyledSection>
      <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
        <ButtonLoader onClick={onMediaSubmit} isLoading={isLoading}>
          <BasicTypography title="Save" variant="button" />
        </ButtonLoader>
      </Box>
      <SharedDialog
        handleCloseCb={() => setSelectedImageType(null)}
        open={typeDialogOpen}
        setOpen={(val) => setTypeDialogOpen(val)}
        hasActions={false}
        textConfig={{
          title: "Select Image Type",
          description: undefined,
        }}
      >
        <Box display={"flex"} flex={1} gap={1}>
          {ImageTypes.map((item) => {
            return (
              <Card
                onClick={() => handleSelectImageType(item.media_type)}
                sx={{
                  cursor: "pointer",
                  width: 140,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: 0,
                }}
                key={item.media_type}
              >
                <CardHeader title={item.title} />
                <CardContent>
                  <item.icon
                    sx={{ width: "50px", height: "50px" }}
                    fontSize={"inherit"}
                  />
                </CardContent>
              </Card>
            );
          })}
        </Box>
      </SharedDialog>
    </FormProvider>
  );
};

export default EventMediaUpload;
