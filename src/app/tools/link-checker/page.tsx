import { linkCheckerContent, linkCheckerMeta } from "@/components/tools/content-link";
import { LinkCheck } from "@/components/tools/link-check";
import { toolPaths } from "@/components/tools/paths";
import { ToolPage, toolMetadata } from "@/components/tools/tool-page";

const m = linkCheckerMeta.en;

export const metadata = toolMetadata({
  title: m.title,
  description: m.description,
  paths: toolPaths.linkChecker,
  lang: "en",
});

export default function LinkCheckerPage() {
  return (
    <ToolPage
      lang="en"
      title={m.h1}
      intro={m.intro}
      switchPaths={toolPaths.linkChecker}
      content={linkCheckerContent.en}
    >
      <LinkCheck lang="en" />
    </ToolPage>
  );
}
