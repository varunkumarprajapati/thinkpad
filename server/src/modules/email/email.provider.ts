import nodemailer from "nodemailer";
import type { SentMessageInfo, Transporter } from "nodemailer";
import type {
  EmailProviderName,
  MailOptions,
  EmailProvider,
  NodemailerConfig,
} from "./email.types.ts";
import { env } from "../../config/env.ts";

class SMTPProvider implements EmailProvider {
  private readonly transporter: Transporter;

  constructor(config: NodemailerConfig) {
    this.transporter = nodemailer.createTransport({
      host: config.host,
      secure: config.secure,
      port: config.port,
      auth: {
        pass: config.pass,
        user: config.user,
      },
    });
  }

  async sendMail(mailOptions: MailOptions): Promise<SentMessageInfo> {
    return this.transporter.sendMail({
      to: mailOptions.to,
      subject: mailOptions.subject,
      html: mailOptions.html,
      ...(mailOptions.from ? { from: mailOptions.from } : {}),
    });
  }
}

export class GmailProvider extends SMTPProvider {}

export class EtherealProvider extends SMTPProvider {
  override async sendMail(mailOptions: MailOptions): Promise<SentMessageInfo> {
    const info = await super.sendMail({
      to: mailOptions.to,
      subject: mailOptions.subject,
      html: mailOptions.html,
      ...(mailOptions.from && { from: mailOptions.from }),
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) console.info("Ethereal preview URL:", previewUrl);

    return info;
  }
}

export function createProvider(provider: EmailProviderName) {
  switch (provider) {
    case "gmail":
      return new GmailProvider({
        host: env.EMAIL_HOST,
        port: env.EMAIL_PORT,
        secure: env.EMAIL_SECURE,
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      });

    case "ethereal":
      return new EtherealProvider({
        host: env.EMAIL_HOST,
        port: env.EMAIL_PORT,
        secure: env.EMAIL_SECURE,
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      });

    default:
      throw new Error(`Unknown email provider is used ${provider}`);
  }
}
