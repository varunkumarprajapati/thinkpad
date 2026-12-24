import path from "node:path";
import ejs from "ejs";
import type {
  EmailTemplateData,
  EmailTemplateName,
  RenderEmailResponse,
} from "./template.types.ts";

export class TemplateService {
  private readonly templateDirectory: string;

  constructor() {
    this.templateDirectory = path.join(
      process.cwd(),
      "src/modules/email/templates",
    );
  }

  async render<K extends EmailTemplateName>(
    template: K,
    data: EmailTemplateData[K],
  ): Promise<RenderEmailResponse> {
    const filePath = path.join(this.templateDirectory, `${template}.ejs`);
    const html = await ejs.renderFile(filePath, data);
    return { html };
  }
}
