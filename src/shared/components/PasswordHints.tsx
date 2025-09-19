import { Box } from "@mui/material";
import { memo, useMemo } from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { PASSWORD_REGEX, PASSWORD_REGEX_DESC } from "resources/index";
import { BasicTypography } from "shared/ui/Typography";

function PasswordHints({ password }: { password: string }) {
  const rules = useMemo(() => {
    return [
      {
        isValid: PASSWORD_REGEX.lowercase.test(password),
        text: PASSWORD_REGEX_DESC.lowercase,
      },
      {
        isValid: PASSWORD_REGEX.symbol.test(password),
        text: PASSWORD_REGEX_DESC.symbol,
      },
      {
        isValid: PASSWORD_REGEX.uppercase.test(password),
        text: PASSWORD_REGEX_DESC.uppercase,
      },
      {
        isValid: password?.length > 7,
        text: PASSWORD_REGEX_DESC.length,
      },
    ];
  }, [password]);

  const hints = useMemo(() => {
    return (
      <Box
        display="grid"
        sx={{
          gridTemplateColumns: { xs: "repeat(1, 1fr)", sm: "repeat(2, 1fr)" },
          gap: 1,
        }}
      >
        {rules.map((rule, index) => (
          <Box display="flex" alignItems="center" key={index}>
            <CheckCircleIcon color={rule.isValid ? "success" : "error"} />
            <BasicTypography title={rule.text} fontSize={12} sx={{ ml: 1 }} />
          </Box>
        ))}
      </Box>
    );
  }, [rules]);

  return <>{hints}</>;
}

const MemoizedPasswordHints = memo(PasswordHints);

export default MemoizedPasswordHints;
