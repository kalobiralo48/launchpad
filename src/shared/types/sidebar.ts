export interface SidebarLogoConfig {
  title: string;
  subtitle?: string;
  href: string;
  icon?: string;
  badge?: string;
}

export interface SidebarNavItem {
  title: string;
  href: string;
  icon: string;
  badge?: string | number;
  exact?: boolean;
  disabled?: boolean;
}

export interface SidebarNavGroup {
  title: string;
  items: SidebarNavItem[];
}

export interface SidebarPopoverLink {
  title: string;
  href: string;
  icon: string;
  badge?: string;
}

export interface SidebarPopoverConfig {
  userLinks: SidebarPopoverLink[];
  softwareLinks: SidebarPopoverLink[];
}

export interface SidebarConfig {
  logo: SidebarLogoConfig;
  navGroups: SidebarNavGroup[];
  popover: SidebarPopoverConfig;
}

export interface SidebarUser {
  name: string;
  email?: string | null;
  username?: string | null;
  image?: string | null;
}
