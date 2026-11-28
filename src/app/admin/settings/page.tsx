import { AdminShell } from "@/components/AdminShell";
import { SettingsForm } from "@/components/SettingsForm";
import { getSettings } from "@/lib/content";
export default async function Settings() {
  const values = await getSettings();
  return <AdminShell title="Settings" roles={["owner"]}><p className="lead">Leave a field blank to go back to the built-in default (saving a blank field clears what you saved before). Every value is checked before anything is saved.</p><SettingsForm values={values} /></AdminShell>;
}
