import { websiteCheckMeta } from "@/components/tools/content-site";
import { toolPaths } from "@/components/tools/paths";
import { ThanksPage, toolThanksMetadata } from "@/components/tools/tool-page";

export const metadata = toolThanksMetadata({
  title: websiteCheckMeta.nl.thanksTitle,
  paths: toolPaths.websiteCheckThanks,
  lang: "nl",
});

export default function WebsiteCheckThanksNlPage() {
  return <ThanksPage lang="nl" switchPaths={toolPaths.websiteCheckThanks} />;
}
