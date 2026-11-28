import { websiteCheckMeta } from "@/components/tools/content-site";
import { toolPaths } from "@/components/tools/paths";
import { ThanksPage, toolThanksMetadata } from "@/components/tools/tool-page";

export const metadata = toolThanksMetadata({
  title: websiteCheckMeta.en.thanksTitle,
  paths: toolPaths.websiteCheckThanks,
  lang: "en",
});

export default function WebsiteCheckThanksPage() {
  return <ThanksPage lang="en" switchPaths={toolPaths.websiteCheckThanks} />;
}
