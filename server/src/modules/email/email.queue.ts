import { Queue } from "bullmq";
import { redis } from "../../database/redis.ts";
import type { MailJobPayloads } from "./index.ts";
import { EMAIL_QUEUE_NAME } from "./email.constants.ts";

const emailQueue = new Queue(EMAIL_QUEUE_NAME, {
  connection: redis,
});

export function addEmailToQueue<K extends keyof MailJobPayloads>(
  jobName: K,
  data: MailJobPayloads[K],
  delay?: number,
) {
  emailQueue.add(jobName, data, delay === undefined ? {} : { delay });
}
