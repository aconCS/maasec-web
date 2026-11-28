import { linkCheckerContent, linkCheckerMeta } from "@/components/tools/content-link";
import { LinkCheck } from "@/components/tools/link-check";
import { toolPaths } from "@/components/tools/paths";
import { ToolPage, toolMetadata } from "@/components/tools/tool-page";

const m = linkCheckerMeta.nl;

export const metadata = toolMetadata({
  title: m.title,
  description: m.description,
  paths: toolPaths.linkChecker,
  lang: "nl",
});

export default function LinkCheckerNlPage() {
  return (
    <ToolPage
      lang="nl"
      title={m.h1}
      intro={m.intro}
      switchPaths={toolPaths.linkChecker}
      content={linkCheckerContent.nl}
    >
      <LinkCheck lang="nl" />
    </ToolPage>
  );
}
