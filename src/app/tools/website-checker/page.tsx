import { websiteCheckerContent, websiteCheckerMeta } from "@/components/tools/content-link";
import { LinkCheck } from "@/components/tools/link-check";
import { toolPaths } from "@/components/tools/paths";
import { ToolPage, toolMetadata } from "@/components/tools/tool-page";

const m = websiteCheckerMeta.en;

export const metadata = toolMetadata({
  title: m.title,
  description: m.description,
  paths: toolPaths.websiteChecker,
  lang: "en",
});

export default function WebsiteCheckerPage() {
  return (
    <ToolPage
      lang="en"
      title={m.h1}
      intro={m.intro}
      switchPaths={toolPaths.websiteChecker}
      content={websiteCheckerContent.en}
    >
      <LinkCheck lang="en" />
    </ToolPage>
  );
}
