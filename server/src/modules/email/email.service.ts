import type { EmailProvider, EmailMessage } from "./email.types.ts";
import { TemplateService } from "./template.service.ts";

export class EmailService {
  private readonly provider: EmailProvider;
  private readonly templateService: TemplateService;
  private readonly from: string;

  constructor(
    provider: EmailProvider,
    templateService: TemplateService,
    from: string,
  ) {
    this.provider = provider;
    this.templateService = templateService;
    this.from = from;
  }

  async send(message: EmailMessage) {
    const { html } = await this.templateService.render(
      message.templateName,
      message.data,
    );

    return this.provider.sendMail({
      from: this.from,
      to: message.to,
      subject: message.subject,
      html,
    });
  }
}
