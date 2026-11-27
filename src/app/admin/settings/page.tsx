import { AdminShell } from "@/components/AdminShell";
import { SettingsForm } from "@/components/SettingsForm";
import { getSettings } from "@/lib/content";
export default async function Settings() {
  const values = await getSettings();
  return <AdminShell title="Settings" roles={["owner"]}><p className="lead">Leave a field blank to keep using the built-in default. An empty field here never overwrites a value you saved earlier.</p><SettingsForm values={values} /></AdminShell>;
}
