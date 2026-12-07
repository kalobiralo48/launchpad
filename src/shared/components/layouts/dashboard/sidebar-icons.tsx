import {
  BarChart3Icon,
  BellIcon,
  BookOpenIcon,
  ChevronsUpDownIcon,
  CircleDotIcon,
  FileTextIcon,
  FolderGit2Icon,
  HelpCircleIcon,
  HomeIcon,
  LayersIcon,
  LogOutIcon,
  PanelLeftCloseIcon,
  PanelLeftIcon,
  PanelLeftOpenIcon,
  SettingsIcon,
  SparklesIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import React, { type JSX } from "react";

const ICON_MAP: Record<string, LucideIcon> = {
  Home: HomeIcon,
  BarChart3: BarChart3Icon,
  FileText: FileTextIcon,
  FolderGit2: FolderGit2Icon,
  Settings: SettingsIcon,
  User: UserIcon,
  Bell: BellIcon,
  BookOpen: BookOpenIcon,
  Sparkles: SparklesIcon,
  HelpCircle: HelpCircleIcon,
  Layers: LayersIcon,
  PanelLeftClose: PanelLeftCloseIcon,
  PanelLeftOpen: PanelLeftOpenIcon,
  PanelLeft: PanelLeftIcon,
  ChevronsUpDown: ChevronsUpDownIcon,
  LogOut: LogOutIcon,
};

export function SidebarIcon({
  name,
  className,
}: {
  name?: string;
  className?: string;
}): JSX.Element {
  const IconComponent = (name ? ICON_MAP[name] : undefined) ?? CircleDotIcon;
  return <IconComponent className={className} />;
}
