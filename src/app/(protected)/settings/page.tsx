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

export async function generateMetadata({
  searchParams,
}: SettingsPageProps): Promise<Metadata> {
  const tab = (await searchParams).tab ?? "account";
  const tabLabel = items.find((item) => item.key === tab)?.label ?? "Account";
  return { title: `${tabLabel} · Settings` };
}

export default async function SettingsPage({
  searchParams,
}: SettingsPageProps) {
  const tab = (await searchParams).tab ?? "account";
  return (
    <div className="mx-auto w-full max-w-205 sm:px-8 pt-6 md:pt-8 pb-10">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-[1.875rem] text-foreground">Settings</h1>
        <p className="text-sm text-muted-fg mt-0.5">
          Manage your account and preferences
        </p>
      </div>

      {/* Two-column layout */}
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-10">
        {/* Left nav */}
        <div className="min-w-0 md:shrink-0">
          <SettingsSideNav active={tab} />
        </div>
        {/* Content panel */}
        <div className="flex-1 min-w-0">{SECTIONS[tab]}</div>
      </div>
    </div>
  );
}
