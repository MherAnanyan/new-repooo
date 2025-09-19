import { Button, FormHelperText } from "@mui/material";
import { ChangeEventHandler, ReactNode, useRef } from "react";
import { Controller, RegisterOptions, useFormContext } from "react-hook-form";
import useTranslation from "shared/hooks/useTranslation";

export interface IFile {
  file: File;
  id: number;
}

interface IProps {
  buttonKey?: string;
  onFileLoad: ({ target, files }: { files: IFile[]; target: string }) => void;
  accept?: string;
  preClick?: () => void;
  disabled?: boolean;
  multiple?: boolean;
  autoRemove?: boolean;
  Icon?: () => ReactNode;
  name: string;
  rules?: Omit<
    RegisterOptions,
    "disabled" | "valueAsNumber" | "valueAsDate" | "setValueAs"
  >;
  ext_ref?: React.Ref<HTMLInputElement> | undefined;
}

const FileInput = ({
  buttonKey = "upload_file",
  onFileLoad,
  preClick,
  accept = ".jpeg, .png,.jpg",
  disabled = false,
  multiple = false,
  name,
  Icon,
  rules,
  ext_ref,
}: IProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ref = useRef<any>(null);
  const { t } = useTranslation();

  const {
    control,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const handleClick = () => {
    preClick?.();
    ref?.current?.click();
  };

  const handleChange: ChangeEventHandler<HTMLInputElement> | undefined = (
    e
  ) => {
    if (e.target.files?.length) {
      const files = Array.from(e.target.files).map((file) => {
        return {
          file,
          id: Date.now(),
        };
      });
      onFileLoad({ files, target: e.target.name });
      clearErrors(name);
    }
    e.target.value = "";
  };

  return (
    <>
      <Button
        variant="contained"
        sx={{
          "& input": {
            display: "none",
          },
        }}
        onClick={handleClick}
      >
        {Icon ? <Icon /> : null}
        <Controller
          name={name}
          control={control}
          rules={rules}
          render={() => {
            return (
              <input
                type="file"
                disabled={disabled}
                accept={accept}
                ref={ext_ref || ref}
                multiple={multiple}
                onChange={handleChange}
                name={name}
              />
            );
          }}
        />
        {t(buttonKey)}
      </Button>
      {errors?.[name]?.message ? (
        <FormHelperText error>
          {errors?.[name]?.message as string}
        </FormHelperText>
      ) : null}
    </>
  );
};

export default FileInput;
