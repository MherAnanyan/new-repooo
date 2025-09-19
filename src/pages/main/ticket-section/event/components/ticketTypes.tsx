import { Add, Remove } from "@mui/icons-material";
import { Box } from "@mui/material";
import Grid from "@mui/material/Grid2";
import {
  FormProvider,
  useFieldArray,
  useFormContext,
  useWatch,
} from "react-hook-form";
import EntriesWrapper from "shared/components/EntriesWrapper";
import { requiredRules } from "shared/helpers/validators";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicCheck from "shared/ui/Checkbox";
import InputField from "shared/ui/TextInput";
import { EEventType } from "store/enums";
import { defaultTicketTypes } from "../data/constants";
import { ILanguage } from "store/interface/common";

export const TicketTypes = ({
  selectedEventType,
  selectedLocation,
  selectedChart,
  watchLang,
  languages,
}) => {
  const methods = useFormContext();
  const { control } = methods;
  const ticketTypes = useWatch({ control, name: "ticketTypes" });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "ticketTypes",
  });

  return (
    <>
      <FormProvider {...methods}>
        {selectedEventType && selectedLocation && (
          <EntriesWrapper>
            {selectedEventType === EEventType.Seated && selectedChart && (
              <>
                {ticketTypes?.map((item, index) => {
                  return (
                    <Grid container spacing={2} mb={2} key={item.category_key}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Box sx={{ display: "flex", gap: 1 }}>
                          {item?.color && (
                            <Box>
                              <Box
                                sx={{
                                  width: 37,
                                  height: 37,
                                  backgroundColor: item.color,
                                  borderRadius: "50%",
                                }}
                              />
                            </Box>
                          )}
                          <InputField
                            name={`ticketTypes[${index}].entries[${watchLang}].title`}
                            label={"Title"}
                            rules={requiredRules}
                            listenToWatch
                          />
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <InputField
                          name={`ticketTypes[${index}].price`}
                          label={"Price"}
                          rules={{
                            ...requiredRules,
                            max: {
                              value: 1000000,
                              message: "Maximum Amount is 1000000 AMD",
                            },
                          }}
                          type="number"
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 3 }}>
                        <BasicCheck
                          name={`ticketTypes[${index}].visible`}
                          label={"Visible"}
                        />
                      </Grid>
                    </Grid>
                  );
                })}
              </>
            )}
            {selectedEventType !== EEventType.Seated && (
              <>
                {fields.map((item, index) => {
                  return (
                    <Grid container spacing={2} key={item.id} mb={2}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <InputField
                          name={`ticketTypes[${index}].entries.${watchLang}.title`}
                          label={"Title"}
                          rules={requiredRules}
                          listenToWatch
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 2.5 }}>
                        <InputField
                          name={`ticketTypes[${index}].price`}
                          label={"Price"}
                          startWithZero
                          rules={{
                            ...requiredRules,
                            max: {
                              value: 1000000,
                              message: "Maximum Amount is 1000000 AMD",
                            },
                          }}
                          type="number"
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 2.5 }}>
                        <InputField
                          name={`ticketTypes[${index}].limit`}
                          label={"Limit"}
                          type="number"
                          rules={requiredRules}
                        />
                      </Grid>
                      <Grid size={{ xs: 6, sm: 2 }}>
                        <BasicCheck
                          name={`ticketTypes[${index}].visible`}
                          label={"Visible"}
                        />
                      </Grid>
                      <Grid
                        size={{ xs: 6, sm: 1 }}
                        sx={{ display: "flex", justifyContent: "flex-end" }}
                      >
                        <ButtonLoader
                          sx={{
                            padding: { xs: "6px 16px;" },
                            minWidth: { xs: 20 },
                            backgroundColor: "error.main",
                          }}
                          onClick={() => remove(index)}
                          isLoading={false}
                          disabled={fields?.length < 2}
                        >
                          <Remove />
                        </ButtonLoader>
                      </Grid>
                    </Grid>
                  );
                })}
                <Grid container spacing={1}>
                  <Grid
                    size={{ xs: 12 }}
                    sx={{ display: "flex", justifyContent: "flex-end" }}
                  >
                    <ButtonLoader
                      sx={{
                        padding: { xs: "6px 16px;" },
                        minWidth: { xs: 20 },
                      }}
                      onClick={() => {
                        const ticketTypeEntries = {};
                        languages?.forEach(({ id }: ILanguage) => {
                          ticketTypeEntries[id] = {
                            title: "",
                          };
                        });
                        append({
                          ...defaultTicketTypes[0],
                          entries: ticketTypeEntries,
                        });
                      }}
                      isLoading={false}
                      disabled={fields?.length > 10}
                    >
                      <Add />
                    </ButtonLoader>
                  </Grid>
                </Grid>
              </>
            )}
          </EntriesWrapper>
        )}
      </FormProvider>
    </>
  );
};
