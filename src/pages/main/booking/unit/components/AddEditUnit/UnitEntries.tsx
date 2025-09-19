import { Skeleton } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import EntriesWrapper from "shared/components/EntriesWrapper";
import AlertDialog from "shared/components/alertDialog";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import InputField from "shared/ui/TextInput";
import { selectLanguages } from "store/slices/common";

const UnitEntries = ({ onSubmit, actionTitle, isLoading, entryData }) => {
  const { control, handleSubmit } = useFormContext();

  const watchLang = useWatch({ control, name: "lang" });

  const languages = useSelector(selectLanguages);

  return (
    <>
      {languages?.length && watchLang ? (
        <EntriesWrapper>
          <Grid container spacing={2} sx={{ maxWidth: { lg: "70%" } }}>
            <Grid size={{ xs: 12, sm: 7 }}>
              <InputField
                name={`entries.${watchLang}.name`}
                label={"Name"}
                listenToWatch
                rules={{ ...requiredRules, ...requiredCharacterLength }}
              />
            </Grid>
            <Grid size={12}>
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
      <AlertDialog
        variant="warning"
        open={entryData.isSubmitConfirmationModalOpen}
        setOpen={entryData.setSubmitConfirmationModalOpen}
        onSuccess={handleSubmit(onSubmit)}
        handleCloseCb={entryData.closeSubmitConfirmationModalCb}
        isLoading={isLoading}
        textConfig={{
          title: actionTitle,
          description: undefined,
          messageTop: `There are unregistered languages :${entryData.notRegisteredLanguages}`,
          messageBottom:
            "Are you sure you want continue without filling all fields ?",
        }}
      />
    </>
  );
};

export default UnitEntries;
