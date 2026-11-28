import { WorkshopsPage, workshopsMetadata } from "@/components/workshops/workshops-page";

export const metadata = workshopsMetadata("en");

export default function WorkshopsEnPage() {
  return <WorkshopsPage lang="en" />;
}
