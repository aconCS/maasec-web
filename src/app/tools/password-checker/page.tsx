import Link from "next/link";
import { passwordContent, passwordMeta, passwordTips } from "@/components/tools/content-password";
import { PasswordCheck } from "@/components/tools/password-check";
import { toolPaths } from "@/components/tools/paths";
import { ToolPage, toolMetadata } from "@/components/tools/tool-page";
import { ChecklistBox } from "@/components/ww/checklist-box";

export const metadata = toolMetadata({
  title: passwordMeta.title,
  description: passwordMeta.description,
  paths: toolPaths.passwordChecker,
});

export default function PasswordCheckerPage() {
  return (
    <ToolPage lang="en" title={passwordMeta.h1} intro={passwordMeta.intro} content={passwordContent}>
      <PasswordCheck />
      <section aria-label="Quick tips" className="flex flex-col gap-4">
        <h2 className="font-display text-[22px] leading-tight font-bold text-blue-900">
          Three quick tips
        </h2>
        <ul className="flex flex-col gap-2.5 pl-1">
          {passwordTips.map((tip) => (
            <li key={tip} className="flex gap-3">
              <span aria-hidden className="mt-[11px] h-1.5 w-1.5 flex-none rounded-full bg-blue-600" />
              <span className="font-body text-[17px] leading-[1.7] text-gray-800">{tip}</span>
            </li>
          ))}
        </ul>
        <p className="font-body text-[17px] leading-[1.7] text-gray-800">
          More in our guide:{" "}
          <Link
            href={toolPaths.guidePasswords}
            className="font-medium text-blue-700 underline underline-offset-[3px] hover:text-blue-900"
          >
            how to create a strong password
          </Link>
          .
        </p>
      </section>
      <ChecklistBox />
    </ToolPage>
  );
}
