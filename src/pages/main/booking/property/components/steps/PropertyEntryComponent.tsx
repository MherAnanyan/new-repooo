import Skeleton from "@mui/material/Skeleton";
import Grid from "@mui/material/Grid2";
import { useMemo } from "react";
import EntriesWrapper from "shared/components/EntriesWrapper";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import InputField from "shared/ui/TextInput";
import { ILanguage } from "store/interface/common";

interface IProps {
  watchLang: number | string;
  languages: ILanguage[];
}

export const PropertyEntryComponent = ({ watchLang, languages }: IProps) => {
  const PropertyEntries = useMemo(() => {
    return (
      <>
        {languages?.length && watchLang ? (
          <EntriesWrapper hasMT={false}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <InputField
                  name={`entries.${watchLang}.name`}
                  label={"Name"}
                  listenToWatch
                  rules={{ ...requiredRules, ...requiredCharacterLength }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 8, lg: 12 }}>
                <InputField
                  name={`entries.${watchLang}.description`}
                  label={"Description"}
                  listenToWatch
                  multiline
                />
              </Grid>
            </Grid>
          </EntriesWrapper>
        ) : (
          <Skeleton height={182} />
        )}
      </>
    );
  }, [languages, watchLang]);

  return { PropertyEntries };
};
