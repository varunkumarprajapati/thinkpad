export interface EmailTemplateData {
  welcome: {
    to: string;
    username: string;
  };
  "email-verification": {
    verificationUrl: string;
    username: string;
  };
  "reset-password": {
    to: string;
    username: string;
    resetUrl: string;
  };
}

export type EmailTemplateName = keyof EmailTemplateData;

export interface RenderEmailResponse {
  html: string;
}
