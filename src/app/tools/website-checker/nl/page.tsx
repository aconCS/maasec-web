import { websiteCheckerContent, websiteCheckerMeta } from "@/components/tools/content-link";
import { LinkCheck } from "@/components/tools/link-check";
import { toolPaths } from "@/components/tools/paths";
import { ToolPage, toolMetadata } from "@/components/tools/tool-page";

const m = websiteCheckerMeta.nl;

export const metadata = toolMetadata({
  title: m.title,
  description: m.description,
  paths: toolPaths.websiteChecker,
  lang: "nl",
});

export default function WebsiteCheckerNlPage() {
  return (
    <ToolPage
      lang="nl"
      title={m.h1}
      intro={m.intro}
      switchPaths={toolPaths.websiteChecker}
      content={websiteCheckerContent.nl}
    >
      <LinkCheck lang="nl" />
    </ToolPage>
  );
}
