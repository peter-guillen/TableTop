// components/AdminRouter.jsx
import { AdminTable } from "./AdminTable.tsx";
import { AdminActivity } from "./AdminActivity.tsx";
import { AdminUsers } from "./AdminUsers.tsx";
import { AdminDashboard } from "./AdminDashboard.tsx";
import type { AdminSectionConfig } from "./AdminDashboard.tsx";
import React from "react";

interface AdminRouterTypes {
  activeSection: string;
  searchTerm: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  sectionConfig: AdminSectionConfig;
  canManageUsers: boolean;
  currentUserId?: string;
  onRoleChange: (id: string, role: string) => void;
}

export function AdminRoutes({
  activeSection,
  searchTerm,
  onSearchChange,
  sectionConfig,
  canManageUsers,
  currentUserId,
  onRoleChange,
}: AdminRouterTypes) {
  switch (activeSection) {
    // DASHBOARD
    case "dashboard":
      return (
        <AdminDashboard
          sectionConfig={sectionConfig}
          canManageUsers={canManageUsers}
        />
      );

    // ACTIVITY (the tab needs activity:view, and so does the server)
    case "activity":
      return <AdminActivity />;

    // USERS (admin only; the tab is hidden for moderators)
    case "users":
      if (!canManageUsers) {
        return (
          <AdminDashboard
            sectionConfig={sectionConfig}
            canManageUsers={canManageUsers}
          />
        );
      }
      return (
        <AdminUsers
          users={sectionConfig.users.data}
          currentUserId={currentUserId}
          onDelete={sectionConfig.users.deleteFn}
          onRoleChange={onRoleChange}
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
        />
      );

    // POWERS
    case "powers":
      return (
        <AdminTable
          title="Powers"
          columns={["Name", "Kind", "School", "Action", "Recharge"]}
          data={sectionConfig.powers.data}
          activeSection="powers"
          onDelete={sectionConfig.powers.deleteFn}
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          renderRow={(power) => [
            power.name,
            power.kind,
            power.school ?? "-",
            power.activation?.action?.replace("_", " ") ?? "-",
            power.recharge?.replace("_", " ") ?? "-",
          ]}
        />
      );

    // ITEMS
    case "items":
      return (
        <AdminTable
          title="Items"
          columns={["Name", "Category", "Rarity", "Value"]}
          data={sectionConfig.items.data}
          activeSection="items"
          onDelete={sectionConfig.items.deleteFn}
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          renderRow={(item) => [
            item.name,
            item.category,
            item.rarity ?? "-",
            item.value,
          ]}
        />
      );

    // PROFESSIONS
    case "professions":
      return (
        <AdminTable
          title="Professions"
          columns={[
            "Name",
            "Weapon Proficiencies",
            "Armor Proficiencies",
            "Levels",
          ]}
          data={sectionConfig.professions.data}
          activeSection="professions"
          onDelete={sectionConfig.professions.deleteFn}
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          renderRow={(profession) => [
            profession.name,
            profession.weaponProficiencies?.join(", ") || "-",
            profession.armorProficiencies?.join(", ") || "-",
            profession.levelRewards?.length ?? 0,
          ]}
        />
      );

    // ARTICLES
    case "articles":
      return (
        <AdminTable
          title="Articles"
          columns={["Title", "Author", "Status", "Created", "Updated"]}
          data={sectionConfig.articles.data}
          activeSection="articles"
          onDelete={sectionConfig.articles.deleteFn}
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          renderRow={(article) => [
            article.title || "Untitled",
            article.author?.username ?? "-",
            article.status === "draft" ? "Draft" : "Published",
            new Date(article.createdAt).toLocaleDateString(),
            new Date(article.updatedAt).toLocaleDateString(),
          ]}
        />
      );

    // DEFAULT
    default:
      return (
        <AdminDashboard
          sectionConfig={sectionConfig}
          canManageUsers={canManageUsers}
        />
      );
  }
}
