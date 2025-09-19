export interface ICommonInitialState {
  isTableLoading: boolean;
  languages: ILanguage[];
  isButtonLoading: boolean;
  currentLanguage: number;
  translations: ITranslations;
  isAppBarOpen: boolean;
}

interface ITranslations {
  [key: string]: string;
}

export interface ITranslationByLang {
  [key: string]: string;
}

export interface ITranslation {
  id: number;
  key: string;
  entries: { [key: string]: string }[];
  languageId: number;
}

export interface ILanguage extends IAddLanguage {
  id: number;
}

export interface IAddLanguage {
  name: string;
  code: string;
}

export interface IEntry {
  id: number;
  value: string;
}

export interface IAddEditTranslation {
  key: string;
  entries: IEntry[];
}
