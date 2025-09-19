import { useState, useCallback, useEffect } from "react";
import { Box, IconButton, Skeleton, Stack } from "@mui/material";
import { useLocation, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import DoDisturbOnIcon from "@mui/icons-material/DoDisturbOn";
import toast from "react-hot-toast";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ButtonLoader from "shared/ui/ButtonLoader";
import { ELocalStorage, ERequestStatus } from "store/enums";
import { IPropertyMedia } from "store/interface/property";
import {
  deletePropertyImages,
  getPropertyById,
  uploadPropertyMedia,
} from "store/slices/property";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  deleteUnitImages,
  getUnitById,
  uploadUnitMedia,
} from "store/slices/unit";
import FileInput, { IFile } from "./FileInput";
import MediaImageWrapper from "./MediaImageWrapper";
import StyledSection from "./StyledSection";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";
import {
  deleteEventImages,
  getEventById,
  uploadEventMedia,
} from "store/slices/event";
import { max_file_size } from "resources/index";
import { IMAGES_API_URL } from "pages/main/ticket-section/performance/data/constants";

interface IUnitMediaFormValues {
  media: IPropertyMedia[];
  files: IFile[];
  name?: string;
  title?: string;
}

const Loader = () => {
  return (
    <Stack spacing={1} sx={{ display: "flex", flexDirection: "row" }}>
      <Skeleton animation="wave" height={200} width={320} />
      <Skeleton animation="wave" height={200} width={320} />
      <Skeleton animation="wave" height={200} width={320} />
      <Skeleton animation="wave" height={200} width={320} />
    </Stack>
  );
};

const MediaUpload = () => {
  const { toastSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const unitId = location?.state?.unitId;
  const propertyId = location?.state?.propertyId;
  const event_id = location?.state?.event_id;
  const languages = useSelector(selectLanguages);
  const isLoading = useSelector(selectButtonLoadingState);

  const methods = useForm<IUnitMediaFormValues>({
    defaultValues: { media: [], files: [], name: "", title: "" },
  });
  const { watch, setValue, control, reset, getValues } = methods;
  const [idsToDelete, setIdsToDelete] = useState<number[] | []>([]);
  const [loading, setLoading] = useState(false);
  const name = getValues("name") || getValues("title");

  const media = useWatch({
    control,
    name: "media",
  });
  const dispatch = useAsyncDispatch();

  const handleFileChange = useCallback(
    async ({ files }) => {
      const allowedExtensions = [".jpeg", ".png", ".jpg", ".webp"];
      const invalidFiles = files.filter((file) => {
        const fileName = file.file.name.toLowerCase();
        return !allowedExtensions.some((ext) => fileName.endsWith(ext));
      });

      if (invalidFiles.length > 0) {
        toast.error(
          "Only specific files are allowed (.jpeg, .png, .jpg, .webp)"
        );
        return;
      }

      const oldImages = watch("media");
      const oldFiles = watch("files");
      const newImages = files.map((file) => {
        const reader = new FileReader();
        reader.readAsDataURL(file.file);
        return new Promise((resolve) => {
          reader.onloadend = () => {
            resolve({ media_path: reader.result, name: file.file.name });
          };
        });
      });
      const allNewImages = await Promise.all(newImages);
      const filteredImages: IPropertyMedia[] = [];
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const filteredFiles: any = [];
      allNewImages.forEach((ol) => {
        const existingImage = oldImages.some(
          (image) => image.media_path === ol.media_path
        );
        if (!existingImage) {
          filteredImages.push(ol);
        }
      });
      files.forEach((f) => {
        const existingFile = oldFiles?.some(
          (of) => of?.file.name === f?.file.name
        );
        if (!existingFile) {
          filteredFiles.push(f);
        }
      });
      setValue("media", [...oldImages, ...filteredImages]);
      setValue("files", [
        ...filteredFiles,
        ...(oldFiles?.length ? oldFiles : []),
      ]);
    },
    [setValue, watch]
  );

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
    }

    navigate(-1);
    dispatch(setButtonLoading(false));
  };

  async function onMediaSubmit() {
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
      formData.files.forEach((file) => {
        filesFormData.append(`files`, file.file as File);
      });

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
  }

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
      const contentName = typedPayload?.entries.find(
        (entry) => entry.language_id === langId
      )?.name;
      const contentTitle = typedPayload?.entries.find(
        (entry) => entry.language_id === langId
      )?.title;
      reset({
        media: typedPayload?.media,
        files: [],
        name: contentName,
        title: contentTitle,
      });
    },
    [dispatch, languages, reset]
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
      }
    }
    setLoading(false);
  }, [languages?.length, unitId, propertyId, event_id, fetchAndReset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTypography title={name} variant="h4" />
      <StyledSection title="Media">
        <Box>
          <FileInput
            buttonKey="Upload images"
            onFileLoad={handleFileChange}
            multiple
            name="gallery"
            accept=".jpeg, .png, .jpg, .webp"
          />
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
                    <img src={mediaUrl} alt={`image_${index}`} />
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
    </FormProvider>
  );
};

export default MediaUpload;
