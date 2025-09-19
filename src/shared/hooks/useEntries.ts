import { useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { ILanguage } from "store/interface/common";
import { selectLanguages } from "store/slices/common";

interface IProps<> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleSubmit: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
}

export interface IBaseEntry {
  id?: number;
  language_id?: number;
  [key: string]: string | number | undefined;
}

export const useEntries = <T extends IBaseEntry>({
  onSubmit,
  handleSubmit,
  control,
}: IProps) => {
  const [notRegisteredLanguages, setNotRegisteredLanguages] = useState<
    string[]
  >([]);
  const [isSubmitConfirmationModalOpen, setSubmitConfirmationModalOpen] =
    useState(false);

  const languages = useSelector(selectLanguages);

  const watchEntries = useWatch({
    control,
    name: "entries",
  });

  const closeSubmitConfirmationModalCb = () => {
    setSubmitConfirmationModalOpen(false);
  };

  const getEntries = useMemo((): T[] => {
    const entries: T[] = [];
    if (watchEntries) {
      for (const [key, value] of Object.entries(watchEntries)) {
        const typedValue = value as T;
        const entry: T = {
          ...(typedValue.id ? { id: typedValue.id } : {}),
          ...typedValue,
          language_id: Number(key),
        };
        entries.push(entry);
      }
    }
    return entries;
  }, [watchEntries]);

  const checkTranslatedDetails = () => {
    const notRegisteredLanguages: string[] = [];
    getEntries.forEach((entry) => {
      const hasFalsyValues = Object.keys(entry).filter((key) => !entry[key]);

      if (hasFalsyValues?.length > 0) {
        const language = languages.find((l) => l.id === entry.language_id);
        if (language) {
          notRegisteredLanguages.push(language?.code);
        }
      }
    });

    if (notRegisteredLanguages?.length) {
      setNotRegisteredLanguages(notRegisteredLanguages);
      setSubmitConfirmationModalOpen(true);
    } else {
      handleSubmit(onSubmit)();
    }
  };

  return {
    checkTranslatedDetails,
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    closeSubmitConfirmationModalCb,
    getEntries,
    setNotRegisteredLanguages,
  };
};

export const setEntriesForEdit = (payload, languages) => {
  const entries = {};
  if (payload?.length) {
    languages?.forEach(({ id }: ILanguage) => {
      const entry = payload.find((e) => e.language_id === id);
      if (entry) {
        entries[id] = {
          ...entry,
          id: entry?.id,
        };
      }
    });
  }
  return entries;
};
