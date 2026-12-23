import { cookies } from "next/headers";
import { Customizer } from "@/components/customizer";
import { PageHeader } from "@/components/page-header";
import { readPrefs } from "@/lib/prefs";

export const metadata = { title: "Appearance" };

export default async function AppearancePage() {
  const prefs = readPrefs(await cookies());
  return (
    <div className="space-y-6">
      <PageHeader title="Appearance">Changes show right away and stay on this device</PageHeader>
      <Customizer initial={prefs} />
    </div>
  );
}
