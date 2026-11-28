import { websiteCheckContent, websiteCheckMeta } from "@/components/tools/content-site";
import { toolPaths } from "@/components/tools/paths";
import { SiteCheck } from "@/components/tools/site-check";
import { ToolPage, toolMetadata } from "@/components/tools/tool-page";

const m = websiteCheckMeta.nl;

export const metadata = toolMetadata({
  title: m.title,
  description: m.description,
  paths: toolPaths.websiteCheck,
  lang: "nl",
});

export default function WebsiteCheckNlPage() {
  return (
    <ToolPage
      lang="nl"
      title={m.h1}
      intro={m.intro}
      switchPaths={toolPaths.websiteCheck}
      content={websiteCheckContent.nl}
    >
      <SiteCheck lang="nl" />
    </ToolPage>
  );
}
