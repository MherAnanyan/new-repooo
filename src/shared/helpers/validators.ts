export const emailRegex =
  /^(?!.*\.\.)[a-zA-Z0-9][a-zA-Z0-9._%+-]*@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const fullNameRegex = /^(?!.* {2})[\p{L}'’-]+(?: [\p{L}'’-]+)+$/u;
export const whiteSpaceRegex = /^(?!.*\s$).+$/;
export const passwordRegex = /(?=.*\d)(?=.*[a-z])(?=.*[A-Z])/;
const numberAndLettersRegex = /^(?=.*\p{L}).*$/u;
export const onlyLettersRegex = /^[a-z][a-z]*(?:\s[a-z]+)*$/;
export const onlyLettersAndDigits = {
  pattern: {
    value: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]+$/,
    message: "Invalid bank account number",
  },
};
export const nameValidationRegex = /^[\p{L}\d\s\-.,']+$/u;
export const sqlRegex =
  /^(?!.*\b(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|FULL|ON|GROUP BY|ORDER BY|HAVING|AS|AND|OR|NOT|NULL)\b)/;

export const tagsRegex =
  /^(?!.*<("[^"]*"|'[^']*'|[^'">])*>|<\/("[^"]*"|'[^']*'|[^'">])*>|<("[^"]*"|'[^']*'|[^'">])*\/>)/;

export const wildCardsRegex = /^(?!.*[%_])/;

export const accentedCharactersRegex = /^(?!.*[À-ž])/;

export const nameValidationPattern = {
  pattern: {
    value: nameValidationRegex,
    message: "Invalid format",
  },
};

export const onlyDecimalNumbers = /^-?\d*\.\d+$/;

export const requiredRules = {
  required: {
    value: true,
    message: "required",
  },
};
export const requiredNumberAndLetters = {
  pattern: {
    value: numberAndLettersRegex,
    message: "Please insert correct address",
  },
};
export const requiredCharacterLength = {
  minLength: { value: 1, message: "Minimum length is 1" },
  maxLength: { value: 100, message: "Maximum 100 characters" },
};
export const phoneNumberRegex = /^\+?[1-9][0-9]{7,14}$/;
export const onlyPositiveNumbers = /^[1-9]\d*$/;
export const onlyPositiveNumbersWithDot = /^(?!0\d*$)\d+(?:\.\d{1,2})?$/;

export const emailRule = {
  pattern: {
    value: emailRegex,
    message: "Invalid Email",
  },
};

export const whiteSpaceRule = {
  pattern: {
    value: whiteSpaceRegex,
    message: "Please remove white space",
  },
};

export const passwordRules = {
  pattern: {
    value: passwordRegex,
    message:
      "Password Should contain minimum of one Uppercase, one Lowercase and one Number",
  },
  minLength: {
    value: 8,
    message: "Minimum length is 8 symbols",
  },
};

export const phoneNumberRules = {
  minLength: {
    value: 9,
    message: "Enter only + or numbers, minimum 9 symbols",
  },
  pattern: {
    value: phoneNumberRegex,
    message: "Enter only + or numbers, minimum 9 symbols",
  },
};

export const invalidChars = ["e", "E", "+", "-", "."];
