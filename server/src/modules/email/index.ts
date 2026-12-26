export type * from "./email.types.ts";
export type * from "./template.types.ts";

export { createProvider } from "./email.provider.ts";
export { EmailService } from "./email.service.ts";
export { TemplateService } from "./template.service.ts";

// ++++++++++++++++++++++++++++++++++++++++++++
import { env } from "../../config/env.ts";
import { createProvider } from "./email.provider.ts";
import { TemplateService } from "./template.service.ts";
import { EmailService } from "./email.service.ts";

const provider = createProvider(env.EMAIL_PROVIDER);
const templateService = new TemplateService();
export const emailService = new EmailService(
  provider,
  templateService,
  `ThinkPad Support ${env.EMAIL_USER}`,
);
