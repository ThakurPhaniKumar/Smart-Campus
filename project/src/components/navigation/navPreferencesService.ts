import type { TabId, Role } from "@/types";
import {
  DEFAULT_SIDEBAR_WIDTH,
  MIN_SIDEBAR_WIDTH,
  MAX_SIDEBAR_WIDTH,
} from "./types";
import type { UserNavPreferences } from "./types";
import { getNavCategoriesForRole } from "./navConfig";

function getDefaultFavoritesForRole(role: Role): TabId[] {
  if (role === "admin") {
    return ["admin_dashboard", "admin_students", "admin_workflows", "admin_attendance"];
  }
  if (role === "faculty") {
    return ["faculty_dashboard", "faculty_mark_attendance", "faculty_timetable", "faculty_grades"];
  }
  return ["overview", "attendance", "timetable", "assignments"];
}

function getDefaultExpandedCategoriesForRole(role: Role): string[] {
  const categories = getNavCategoriesForRole(role);
  // Default to expanding the first 2-3 categories
  return categories.slice(0, 3).map((c) => c.id);
}

export const navPreferencesService = {
  getStorageKey: (role: Role, userId: string = "default"): string => {
    return `smart_campus_nav_prefs_${role}_${userId}`;
  },

  getPreferences: (role: Role, userId: string = "default"): UserNavPreferences => {
    const key = navPreferencesService.getStorageKey(role, userId);
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        const parsedWidth = typeof parsed.sidebarWidth === "number" ? parsed.sidebarWidth : DEFAULT_SIDEBAR_WIDTH;
        const clampedWidth = Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, parsedWidth));
        const validDensity = ["comfortable", "compact", "dense"].includes(parsed.density)
          ? parsed.density
          : "comfortable";

        return {
          density: validDensity,
          isCollapsed: parsed.isCollapsed ?? false,
          sidebarWidth: clampedWidth,
          favorites: parsed.favorites || getDefaultFavoritesForRole(role),
          recentlyVisited: parsed.recentlyVisited || [],
          expandedCategories: parsed.expandedCategories || getDefaultExpandedCategoriesForRole(role),
          showFavorites: parsed.showFavorites ?? true,
          showRecent: parsed.showRecent ?? true,
          reducedMotion: parsed.reducedMotion ?? false,
        };
      }
    } catch (e) {
      console.warn("Failed to read nav preferences:", e);
    }

    const defaultPrefs: UserNavPreferences = {
      density: "comfortable",
      isCollapsed: false,
      sidebarWidth: DEFAULT_SIDEBAR_WIDTH,
      favorites: getDefaultFavoritesForRole(role),
      recentlyVisited: [],
      expandedCategories: getDefaultExpandedCategoriesForRole(role),
      showFavorites: true,
      showRecent: true,
      reducedMotion: false,
    };
    navPreferencesService.savePreferences(role, userId, defaultPrefs);
    return defaultPrefs;
  },

  savePreferences: (role: Role, userId: string = "default", prefs: UserNavPreferences): void => {
    const key = navPreferencesService.getStorageKey(role, userId);
    try {
      localStorage.setItem(key, JSON.stringify(prefs));
    } catch (e) {
      console.error("Failed to save nav preferences:", e);
    }
  },

  toggleFavorite: (role: Role, userId: string, tabId: TabId): TabId[] => {
    const prefs = navPreferencesService.getPreferences(role, userId);
    const exists = prefs.favorites.includes(tabId);
    let updatedFavs: TabId[];
    if (exists) {
      updatedFavs = prefs.favorites.filter((id) => id !== tabId);
    } else {
      updatedFavs = [...prefs.favorites, tabId];
    }
    prefs.favorites = updatedFavs;
    navPreferencesService.savePreferences(role, userId, prefs);
    return updatedFavs;
  },

  reorderFavorites: (role: Role, userId: string, newFavorites: TabId[]): void => {
    const prefs = navPreferencesService.getPreferences(role, userId);
    prefs.favorites = newFavorites;
    navPreferencesService.savePreferences(role, userId, prefs);
  },

  recordVisitedTab: (role: Role, userId: string, tabId: TabId): TabId[] => {
    const prefs = navPreferencesService.getPreferences(role, userId);
    const existing = prefs.recentlyVisited.filter((id) => id !== tabId);
    const updated = [tabId, ...existing].slice(0, 5); // Keep last 5 unique
    prefs.recentlyVisited = updated;
    navPreferencesService.savePreferences(role, userId, prefs);
    return updated;
  },

  clearRecentlyVisited: (role: Role, userId: string): void => {
    const prefs = navPreferencesService.getPreferences(role, userId);
    prefs.recentlyVisited = [];
    navPreferencesService.savePreferences(role, userId, prefs);
  },

  toggleCategory: (role: Role, userId: string, categoryId: string): string[] => {
    const prefs = navPreferencesService.getPreferences(role, userId);
    const isExpanded = prefs.expandedCategories.includes(categoryId);
    let updated: string[];
    if (isExpanded) {
      updated = prefs.expandedCategories.filter((id) => id !== categoryId);
    } else {
      updated = [...prefs.expandedCategories, categoryId];
    }
    prefs.expandedCategories = updated;
    navPreferencesService.savePreferences(role, userId, prefs);
    return updated;
  },

  ensureCategoryExpanded: (role: Role, userId: string, categoryId: string): void => {
    const prefs = navPreferencesService.getPreferences(role, userId);
    if (!prefs.expandedCategories.includes(categoryId)) {
      prefs.expandedCategories.push(categoryId);
      navPreferencesService.savePreferences(role, userId, prefs);
    }
  },

  resetDefaults: (role: Role, userId: string): UserNavPreferences => {
    const defaultPrefs: UserNavPreferences = {
      density: "comfortable",
      isCollapsed: false,
      sidebarWidth: DEFAULT_SIDEBAR_WIDTH,
      favorites: getDefaultFavoritesForRole(role),
      recentlyVisited: [],
      expandedCategories: getDefaultExpandedCategoriesForRole(role),
      showFavorites: true,
      showRecent: true,
      reducedMotion: false,
    };
    navPreferencesService.savePreferences(role, userId, defaultPrefs);
    return defaultPrefs;
  },
};
