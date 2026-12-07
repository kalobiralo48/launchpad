export type HeaderUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export interface NavItemDropdownItem {
  title: string;
  href: string;
  description?: string;
  badge?: string;
  icon?: string;
  isExternal?: boolean;
}

export interface NavItem {
  title: string;
  href?: string;
  badge?: string;
  isExternal?: boolean;
  items?: NavItemDropdownItem[];
}

export interface HeaderActionItem {
  title: string;
  href: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
}

export interface HeaderLogoConfig {
  title: string;
  href: string;
  subtitle?: string;
}

export interface SegmentedSwitchItem {
  title: string;
  href: string;
  isExternal?: boolean;
}

export interface HeaderSegmentedSwitchConfig {
  docs: SegmentedSwitchItem;
  portfolio: SegmentedSwitchItem;
}

export interface HeaderConfig {
  logo: HeaderLogoConfig;
  segmentedSwitch?: HeaderSegmentedSwitchConfig;
  navItems: NavItem[];
  actions: {
    signUp: HeaderActionItem;
  };
}
