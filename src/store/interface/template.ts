export interface ITemplateInitialState {
  dynamicTemplates: IDynamicTemplatesResponse;
}

export interface ITemplate {
  id: number;
  template_id: string;
  title: string;
  content: string;
}

export type IAddUpdateTemplate = Omit<ITemplate, "id">;

export interface ISendNews {
  template_id: number;
}

export interface IDynamicTemplateVersion {
  id: string;
  template_id: string;
  active: number;
  name: string;
  generate_plain_content: boolean;
  subject: string;
  updated_at: string;
  editor: string;
  thumbnail_url: string;
}

export interface IDynamicTemplateDto {
  id: string;
  name: string;
  generation: string;
  updated_at: string;
  versions: IDynamicTemplateVersion[];
}

export interface IDynamicTemplatesResponse {
  templates: IDynamicTemplateDto[];
}
