import { Box, Grid2 as Grid } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import EntriesWrapper from "shared/components/EntriesWrapper";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicCheck from "shared/ui/Checkbox";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ELocalStorage, ERequestStatus } from "store/enums";
import { ILanguage } from "store/interface/common";
import { IEventCategoryEntry } from "store/interface/event";
import { selectLanguages } from "store/slices/common";
import { AddEventCategory, updateEventCategory } from "store/slices/event";

interface FormValues {
  entries: IEventCategoryEntry | null;
  lang: number;
  visible: boolean;
}

const AddEditEventCategory = ({
  active,
  active_child,
  onFinish,
  parent,
  isMain,
}) => {
  const dispatch = useAsyncDispatch();
  const currentLanguage =
    Number(localStorage.getItem(ELocalStorage.Language)) || 1;
  const [isLoading, setLoading] = useState(false);
  const languages = useSelector(selectLanguages);

  const methods = useForm<FormValues>({
    defaultValues: {
      lang: Number(localStorage.getItem(ELocalStorage.Language)) || 1,
      entries: null,
      visible: false,
    },
  });

  const { control, handleSubmit, reset, watch } = methods;

  const watchLang = useWatch({
    control,
    name: "lang",
  });

  const mainData = useMemo(() => {
    if (active_child && active) {
      return isMain ? active : active_child;
    } else if (!active_child && active && !isMain) {
      return null;
    } else {
      return active;
    }
  }, [active, active_child, isMain]);

  const isEdit = useMemo(() => !!mainData?.id, [mainData?.id]);

  const onSubmit = async () => {
    setLoading(true);
    //request to add/edit

    const entries_with_not_filled = getEntries.map((entry) => {
      if (!entry.value) {
        return { ...entry, value: "N/A" };
      }
      return entry;
    });

    const requestData = {
      entries: entries_with_not_filled,
      parent: parent !== mainData?.id ? parent : null,
      visible: watch("visible"),
    };

    if (isEdit) {
      const { meta } = await dispatch(
        updateEventCategory({ body: requestData, id: mainData?.id })
      );

      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        setLoading(false);
        return;
      }
    } else {
      const { meta } = await dispatch(AddEventCategory(requestData));

      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        setLoading(false);
        return;
      }
    }

    onFinish();
    setLoading(false);
  };

  const { getEntries } = useEntries<IEventCategoryEntry>({
    onSubmit,
    handleSubmit,
    control,
  });

  const init = useCallback(() => {
    if (isEdit && mainData) {
      const e = Object.entries(mainData.name).map(([key, value], index) => {
        return {
          id: index,
          language_id: Number(key),
          value,
        };
      });
      const entries = setEntriesForEdit(e, languages);
      reset({
        entries,
        lang: currentLanguage,
        visible: mainData.visible,
      });
    } else {
      const entries = {};
      languages?.forEach(({ id }: ILanguage) => {
        entries[id] = { value: "" };
      });
      methods.reset({
        lang: currentLanguage,
        entries,
        visible: false,
      });
    }
  }, [currentLanguage, isEdit, languages, mainData, methods, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <EntriesWrapper>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <InputField
              name={`entries.${watchLang}.value`}
              label={"Name"}
              listenToWatch
              rules={{ ...requiredRules, ...requiredCharacterLength }}
            />
          </Grid>
        </Grid>
      </EntriesWrapper>
      <BasicCheck name={"visible"} label={"Visibility in headers"} />
      <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
        <ButtonLoader onClick={handleSubmit(onSubmit)} isLoading={isLoading}>
          <BasicTypography title="Save" variant="button" />
        </ButtonLoader>
      </Box>
    </FormProvider>
  );
};

export default AddEditEventCategory;
