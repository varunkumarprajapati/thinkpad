import { Worker } from "bullmq";

import { emailService } from "./index.ts";
import type { MailJobPayloads } from "./index.ts";

import { EMAIL_QUEUE_NAME, MAIL_JOBS } from "./email.constants.ts";
import { buildFrontendUrl } from "../auth/auth.utils.ts";
import { Job } from "bullmq";
import { redis } from "../../database/redis.ts";

type MailJobName = keyof MailJobPayloads;
type MailJobResult = { messageId: string };

const emailHandlers: {
  [K in MailJobName]: (data: MailJobPayloads[K]) => Promise<MailJobResult>;
} = {
  [MAIL_JOBS.AUTH_EMAIL_VERIFICATION]: async (data) => {
    const verificationUrl = buildFrontendUrl("/verify-email", {
      token: data.token,
    });
    return await emailService.send({
      templateName: "email-verification",
      subject: "Verification email",
      to: data.to,
      data: { verificationUrl, username: data.username },
    });
  },

  [MAIL_JOBS.AUTH_FORGOT_PASSWORD]: async (data) => {
    const resetUrl = buildFrontendUrl("/reset-password", {
      token: data.token,
    });
    return await emailService.send({
      templateName: "reset-password",
      to: data.to,
      data: {
        to: data.to,
        username: data.username,
        resetUrl: resetUrl,
      },
      subject: "Reset Your Password",
    });
  },

  [MAIL_JOBS.AUTH_WELCOME]: async (data) => {
    return await emailService.send({
      templateName: "welcome",
      to: data.to,
      data: { to: data.to, username: data.username },
      subject: "Welcome",
    });
  },
};

function dispatchEmailJob<K extends MailJobName>(
  name: K,
  data: MailJobPayloads[K],
): Promise<MailJobResult> {
  const handler = emailHandlers[name];
  if (!handler) {
    throw new Error(`Unknown email job: ${String(name)}`);
  }
  return handler(data);
}

export const emailWorker = new Worker<
  MailJobPayloads[MailJobName],
  MailJobResult,
  MailJobName
>(
  EMAIL_QUEUE_NAME,
  async (
    job: Job<MailJobPayloads[MailJobName], MailJobResult, MailJobName>,
  ) => {
    return await dispatchEmailJob(job.name, job.data);
  },
  { connection: redis },
);

emailWorker.on("failed", (job, error) => {
  console.error(`Email job ${job?.id} failed:`, error.message);
});

emailWorker.on("error", (error) => {
  console.error("Email worker error:", error);
});
