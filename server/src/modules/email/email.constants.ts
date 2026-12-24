export const EMAIL_QUEUE_NAME = "email-queue";

export const MAIL_JOBS = {
  AUTH_EMAIL_VERIFICATION: "auth:email-verification",
  AUTH_WELCOME: "auth:welcome",
  AUTH_FORGOT_PASSWORD: "auth:forgot-password",
} as const;

export type MailJobName = (typeof MAIL_JOBS)[keyof typeof MAIL_JOBS];
