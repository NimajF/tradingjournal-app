import type { Metadata } from "next";
import SettingsSideNav from "./SettingsSideNav";
import AccountSection from "./AccountSection";
import CustomizationSection from "./CustomizationSection";
import DataSection from "./DataSection";
import { items } from "@/lib/constants/settings";

const SECTIONS: Record<string, React.ReactNode> = {
  account: <AccountSection />,
  customization: <CustomizationSection />,
  data: <DataSection />,
};

type SettingsPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

// An unknown ?tab= opens Account instead of an empty panel
const resolveTab = (tab?: string) =>
  items.find((item) => item.key === tab) ?? items[0];

export async function generateMetadata({
  searchParams,
}: SettingsPageProps): Promise<Metadata> {
  const { label } = resolveTab((await searchParams).tab);
  return { title: `${label} · Settings` };
}

export default async function SettingsPage({
  searchParams,
}: SettingsPageProps) {
  const { key: tab } = resolveTab((await searchParams).tab);
  return (
    <div className="mx-auto w-full max-w-205 sm:px-8 mt-2.5 pt-6 md:pt-8 pb-10">
      <div className="mb-8">
        <h1 className="text-[1.875rem] text-foreground">Settings</h1>
        <p className="text-sm text-muted-fg mt-0.5">
          Manage your account and preferences
        </p>
      </div>

      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-10">
        <div className="min-w-0 md:shrink-0">
          <SettingsSideNav active={tab} />
        </div>
        <div className="flex-1 min-w-0">{SECTIONS[tab]}</div>
      </div>
    </div>
  );
}
