import { useCallback } from "react";
import { useSelector } from "react-redux";
import { selectTranslations } from "store/slices/common";

const useTranslation = () => {
  const translations = useSelector(selectTranslations);

  const t = useCallback(
    (key) => {
      // const formattedKey = key ? key.replace(/\s+/g, "_").toLowerCase() : key;
      const formattedKey = key?.replace(/\s+/g, "_").toLowerCase();

      return translations[formattedKey] || key;
    },
    [translations]
  );

  return { t };
};

export default useTranslation;
