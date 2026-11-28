import { emailCheckContent, emailCheckMeta } from "@/components/tools/content-site";
import { toolPaths } from "@/components/tools/paths";
import { SiteCheck } from "@/components/tools/site-check";
import { ToolPage, toolMetadata } from "@/components/tools/tool-page";

export const metadata = toolMetadata({
  title: emailCheckMeta.title,
  description: emailCheckMeta.description,
  paths: toolPaths.emailCheck,
});

export default function EmailSpoofingCheckPage() {
  return (
    <ToolPage
      lang="en"
      title={emailCheckMeta.h1}
      intro={emailCheckMeta.intro}
      content={emailCheckContent}
    >
      <SiteCheck lang="en" mode="email" />
    </ToolPage>
  );
}
