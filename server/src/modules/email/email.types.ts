import type { SentMessageInfo } from "nodemailer";
import type { EmailTemplateData, EmailTemplateName } from "./template.types.ts";
import { MAIL_JOBS } from "./email.constants.ts";
import { addEmailToQueue } from "./email.queue.ts";

export type MailOptions = {
  to: string;
  subject: string;
  html: string;
  from?: string;
};

export interface EmailProvider {
  sendMail(mailOptions: MailOptions): Promise<SentMessageInfo>;
}

export type NodemailerConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
};

export type EmailProviderName = "gmail" | "ethereal";

export type EmailMessage = {
  [TemplateName in EmailTemplateName]: {
    to: string;
    subject: string;
    templateName: TemplateName;
    data: EmailTemplateData[TemplateName];
  };
}[EmailTemplateName];

export interface VerificationEmailInput {
  to: string;
  token: string;
  username: string;
}

export interface WelcomeEmailInput {
  to: string;
  username: string;
}

export interface ResetPasswordEmailInput {
  to: string;
  token: string;
  username: string;
}

export interface MailJobPayloads {
  [MAIL_JOBS.AUTH_WELCOME]: {
    to: string;
    username: string;
  };
  [MAIL_JOBS.AUTH_EMAIL_VERIFICATION]: {
    to: string;
    username: string;
    token: string;
  };
  [MAIL_JOBS.AUTH_FORGOT_PASSWORD]: {
    to: string;
    username: string;
    token: string;
  };
}

export type EmailJob = {
  [K in keyof MailJobPayloads]: {
    name: K;
    data: MailJobPayloads[K];
  };
}[keyof MailJobPayloads];

export type AddEmailToQueue = typeof addEmailToQueue;
