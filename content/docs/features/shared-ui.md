---
title: Shared UI, Dialogs & Themes
description: Reusable Base UI primitives, centralized DialogProvider, responsive Header & DashboardShell layouts, and global dark/light theme sync.
section: features
order: 9
---

`src/shared/` holds design-system primitives, layout shells, hooks, and cross-cutting utilities shared by all features.

## Key Modules

- **UI Primitives** (`src/shared/components/ui/`): `Button`, `Card`, `Dialog`, `AlertDialog`, `Avatar`, `Badge`, `Input`, `Label`, `Popover`, `Switch`, `Tooltip`, `Skeleton`, `Logo`.
- **Centralized Dialogs** (`src/shared/components/dialogs/dialog-provider.tsx` + `src/shared/hooks/use-dialog.ts`): Stack-capable modal system via `openDialog(Component, props, options)`.
- **Navigation Layouts** (`src/shared/components/layouts/`):
  - `Header`, `DesktopNav`, `MobileNav` configured by `src/shared/config/header.ts`.
  - `DashboardShell`, `DashboardSidebar`, `SidebarProvider` (`Cmd/Ctrl + B` collapse shortcut) configured by `src/shared/config/sidebar.ts`.
- **Theme Engine** (`src/shared/lib/theme.ts` + `src/shared/components/providers/theme-watcher.tsx`): Synchronizes `light` / `dark` / `system` across `localStorage`, initial SSR bootstrap script, and OS color-scheme changes.

## Usage

### Opening a Modal Anywhere

```tsx title="Using useDialog()"
import { useDialog } from "@/shared/hooks/use-dialog";

const { openDialog, closeDialog } = useDialog();
openDialog(MyDialogComponent, { itemId: "123" }, { className: "max-w-md" });
```

### Customizing Navigation

Edit `src/shared/config/header.ts` for public top navigation and `src/shared/config/sidebar.ts` for dashboard sidebar groups.

## Boundary Constraint

> [!IMPORTANT]
> Modules inside `src/shared/` must **never** import from `src/features/` or `src/app/`. Keep `shared` domain-agnostic; pass user data and callbacks (`onSignOut`, `onOpenAuth`) down from `src/app/` or feature wrappers like `DashboardAuthShell`.

