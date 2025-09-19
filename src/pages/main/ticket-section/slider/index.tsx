import { Box, Typography } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import {
  deleteSlider,
  getSliderData,
  IEventSlideDetails,
  selectEventSlider,
} from "store/slices/slider";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import ImageList from "./component/ImageList";
import SharedDialog from "shared/ui/Dialog";
import AddEditSlide from "./component/AddEditSlide";
import { selectLanguages } from "store/slices/common";
import { ERequestStatus } from "store/enums";
import toast from "react-hot-toast";
import { ILanguage } from "store/interface/common";
import ButtonLoader from "shared/ui/ButtonLoader";
import useTranslation from "shared/hooks/useTranslation";
import { Add } from "@mui/icons-material";
import { IMediaFileType } from "../event/components/EventMediaUpload";
import { IPropertyMedia } from "store/interface/property";

interface ISliderEntries {
  title: string;
  description: string;
  address: string;
  short_description: string;
}

interface ISliderValues {
  entries: { [key: string]: ISliderEntries } | null;
  lang: number | string;
  media: IPropertyMedia[];
  files: IMediaFileType[];
  name?: string;
  title?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  meta_data: any;
}

const SliderMain = () => {
  const { t } = useTranslation();
  const [activeSlide, setActiveSlide] = useState<IEventSlideDetails | null>(
    null
  );
  const [isAddEditOpen, setAddEditOpen] = useState(false);
  const languages = useSelector(selectLanguages);
  const dispatch = useAsyncDispatch();
  const sliderData = useSelector(selectEventSlider);

  const methods = useForm<ISliderValues>({
    defaultValues: {
      lang: languages?.[0]?.id,
      entries: null,
      media: [],
      files: [],
      name: "",
      title: "",
      meta_data: [],
    },
  });

  const fetchData = useCallback(() => {
    dispatch(getSliderData());
  }, [dispatch]);

  const handleAddEdit = async (id: number) => {
    const active = sliderData.find((i) => i.id === id) || null;
    if (!active) {
      return;
    }
    setActiveSlide(active);
    setAddEditOpen(true);
  };

  const handleRemove = async (id: number) => {
    const { meta } = await dispatch(deleteSlider(id));

    if (meta.requestStatus === ERequestStatus.FULFILLED) {
      toast.success("Slide Removed");

      fetchData();
    }
  };

  const handleAddEditFinish = () => {
    onCloseAddEdit();
    fetchData();
  };

  const onCloseAddEdit = () => {
    setActiveSlide(null);
    resetForm();
    setAddEditOpen(false);
  };

  const handleUploaded = () => {
    setAddEditOpen(true);
  };

  const resetForm = useCallback(() => {
    const entries = {};
    languages?.forEach(({ id }: ILanguage) => {
      entries[id] = {
        title: "",
        description: "",
        address: "",
        short_description: "",
      };
    });
    methods.reset({
      lang: languages?.[0]?.id,
      entries,
    });
  }, [languages, methods]);

  const init = useCallback(() => {
    resetForm();
  }, [resetForm]);

  useEffect(() => {
    init();
    fetchData();
  }, [fetchData, init]);

  return (
    <Box>
      <FormProvider {...methods}>
        <Typography variant="h4">Slides</Typography>
        <ButtonLoader
          onClick={handleUploaded}
          startIcon={<Add />}
          sx={{ mt: 2 }}
        >
          {t("Add slide")}
        </ButtonLoader>
        <ImageList
          list={sliderData}
          onAddEdit={handleAddEdit}
          onRemove={handleRemove}
        />
        <SharedDialog
          open={isAddEditOpen}
          setOpen={setAddEditOpen}
          handleCloseCb={onCloseAddEdit}
          hasActions={false}
          textConfig={{
            title: "Slide Details",
          }}
        >
          <AddEditSlide item={activeSlide} onFinish={handleAddEditFinish} />
        </SharedDialog>
      </FormProvider>
    </Box>
  );
};

export default SliderMain;
