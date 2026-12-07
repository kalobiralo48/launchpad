import type { SidebarConfig } from "../types/sidebar";

export const sidebarConfig: SidebarConfig = {
  logo: {
    title: "Launchpad",
    subtitle: "Studio Workspace",
    href: "/dashboard",
    icon: "Layers",
  },
  navGroups: [
    {
      title: "Workspace",
      items: [
        {
          title: "Overview",
          href: "/dashboard",
          icon: "Home",
          exact: true,
        },
        {
          title: "Analytics",
          href: "/dashboard/analytics",
          icon: "BarChart3",
        },
        {
          title: "Projects",
          href: "/dashboard/projects",
          icon: "FolderGit2",
        },
      ],
    },
    {
      title: "Content & Publishing",
      items: [
        {
          title: "Blog CMS",
          href: "/dashboard/blogs",
          icon: "FileText",
          badge: "New",
        },
      ],
    },
  ],
  popover: {
    userLinks: [
      {
        title: "Profile",
        href: "/dashboard/profile",
        icon: "User",
      },
      {
        title: "Account Settings",
        href: "/dashboard/settings",
        icon: "Settings",
      },
      {
        title: "Notifications",
        href: "/dashboard/notifications",
        icon: "Bell",
      },
    ],
    softwareLinks: [
      {
        title: "Documentation",
        href: "/docs",
        icon: "BookOpen",
      },
      {
        title: "Blog & Guides",
        href: "/blog",
        icon: "FileText",
      },
      {
        title: "Tour Onboarding",
        href: "/onboarding",
        icon: "Sparkles",
      },
      {
        title: "Help & Support",
        href: "mailto:support@starterkit.local",
        icon: "HelpCircle",
      },
    ],
  },
};
