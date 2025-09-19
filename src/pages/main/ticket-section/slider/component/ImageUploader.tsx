import { Add } from "@mui/icons-material";
import { Box } from "@mui/material";
import { useCallback } from "react";
import { useFormContext } from "react-hook-form";
import toast from "react-hot-toast";
import { max_file_size } from "resources/index";
import FileInput from "shared/components/FileInput";

const ImageUploader = ({
  onUpload,
  preClick,
}: {
  onUpload: () => void;
  preClick?: () => void;
}) => {
  const { setValue } = useFormContext();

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
      const fileSize = files?.reduce((acc, curr) => {
        acc += curr.file.size;
        return acc;
      }, 0);
      if (fileSize > max_file_size) {
        toast.error("Try files less than 10mb");
        return;
      }

      const file = files[0];

      const reader = new FileReader();
      reader.readAsDataURL(file.file);

      reader.onloadend = () => {
        setValue("media", [
          { media_path: reader.result, name: file.file.name },
        ]);
        setValue("files", files);
        onUpload();
      };
    },
    [onUpload, setValue]
  );

  return (
    <Box my={2}>
      <FileInput
        Icon={() => <Add />}
        buttonKey="Upload images"
        onFileLoad={handleFileChange}
        preClick={preClick}
        name="gallery"
        accept=" .jpeg, .png, .jpg"
      />
    </Box>
  );
};

export default ImageUploader;
