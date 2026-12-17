/**
 * Centralized Role & Permission definitions shared across Backend APIs and Admin UI.
 * Every sidebar menu, nested submenu, tab, and route has its own granular module key.
 */

export const SUPER_ADMIN_ROLE = 'Super Admin';
export const ADMIN_ROLE = 'admin';

export const ACTION_LABELS = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  delete: 'Delete',
  download: 'Download',
  manage: 'Manage',
};

export const PERMISSION_MODULES = [
  // Core & RBAC
  { key: 'dashboard', label: 'Dashboard: Admin Dashboard', group: 'Core', actions: ['view'] },
  { key: 'users', label: 'Users Management', group: 'Core', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'roles', label: 'Roles Management', group: 'Core', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'permissions', label: 'Permissions Management', group: 'Core', actions: ['view', 'create', 'edit', 'delete'] },

  // Dashboard Sidebar Submenus
  { key: 'tags', label: 'Dashboard: Meta Data (Tags)', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'enquiries', label: 'Dashboard: Enquiries', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete', 'download'] },
  { key: 'services', label: 'Dashboard: All Services & Subservices', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'career', label: 'Dashboard: Career', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'career_applications', label: 'Dashboard: Career Applications', group: 'Dashboard', actions: ['view', 'edit', 'delete', 'download'] },
  { key: 'blogs', label: 'Dashboard: Blog', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'contact_details', label: 'Dashboard: Contact Details', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'team', label: 'Dashboard: Our Team', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'packages', label: 'Dashboard: Our Packages & Features', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'projects', label: 'Dashboard: Our Projects', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'gallery', label: 'Dashboard: Gallery', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'instagram_reels', label: 'Dashboard: Instagram Reels', group: 'Dashboard', actions: ['view', 'create', 'edit', 'delete'] },

  // Home Page Sidebar Submenus
  { key: 'hero_section', label: 'Home Page: Hero Section', group: 'Home Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'home_about', label: 'Home Page: About Section', group: 'Home Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'technologies', label: 'Home Page: Tools & Technologies', group: 'Home Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'faqs', label: 'Home Page: FAQs', group: 'Home Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'vision_mission', label: 'Home Page: Vision-Mission', group: 'Home Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'creatives', label: 'Home Page: Our Creatives', group: 'Home Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'graphics_logo', label: 'Home Page: Graphics Logo', group: 'Home Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'home_projects', label: 'Home Page: Completed Projects', group: 'Home Page', actions: ['view', 'create', 'edit', 'delete'] },

  // SEO Page Sidebar Submenus
  { key: 'seo_services', label: 'SEO Page: SEO Service', group: 'SEO Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'seo_highlights', label: 'SEO Page: SEO Highlights', group: 'SEO Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'seo_forms', label: 'SEO Page: SEO Form', group: 'SEO Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'seo_processes', label: 'SEO Page: SEO Process', group: 'SEO Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'seo_digital', label: 'SEO Page: SEO Digital', group: 'SEO Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'seo_optimization', label: 'SEO Page: SEO Optimization', group: 'SEO Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'seo_strategy', label: 'SEO Page: SEO Strategy', group: 'SEO Page', actions: ['view', 'create', 'edit', 'delete'] },

  // Development Page Sidebar Submenus
  { key: 'dev_commerce', label: 'Development Page: Dev Commerce', group: 'Development Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'dev_cornerstone', label: 'Development Page: Dev Cornerstone', group: 'Development Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'dev_innovation', label: 'Development Page: Dev Innovation', group: 'Development Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'dev_maintain', label: 'Development Page: Dev Maintain', group: 'Development Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'dev_step', label: 'Development Page: Dev Step', group: 'Development Page', actions: ['view', 'create', 'edit', 'delete'] },

  // Google Campaigns Sidebar Submenus
  { key: 'google_campaigns', label: 'Google Campaigns: Google Campaigns', group: 'Google Campaigns', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'google_media', label: 'Google Campaigns: Google Media', group: 'Google Campaigns', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'google_ppc', label: 'Google Campaigns: Google PPC', group: 'Google Campaigns', actions: ['view', 'create', 'edit', 'delete'] },

  // Social Media Page Sidebar Submenus
  { key: 'smm_facebook', label: 'Social Media: Facebook', group: 'Social Media Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'smm_benefit', label: 'Social Media: SMM Benefits', group: 'Social Media Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'smm_youtube', label: 'Social Media: SMM Youtube', group: 'Social Media Page', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'social_service', label: 'Social Media: SMM Services', group: 'Social Media Page', actions: ['view', 'create', 'edit', 'delete'] },

  // City Pages Sidebar Submenus
  { key: 'cities', label: 'City Pages: City Pages', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'approaches', label: 'City Pages: Approach Sections', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'strategic_approaches', label: 'City Pages: Strategic Approach', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'city_services', label: 'City Pages: Services', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'pricing_sections', label: 'City Pages: Pricing Section', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'how_we_works', label: 'City Pages: How We Work', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'city_projects', label: 'City Pages: Projects', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'why_choose_us', label: 'City Pages: Why Choose Us', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'city_faqs', label: 'City Pages: FAQs', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
  { key: 'city_testimonials', label: 'City Pages: Testimonials', group: 'City Pages', actions: ['view', 'create', 'edit', 'delete'] },
];

export function getAllDefaultPermissions() {
  const list = [];
  for (const mod of PERMISSION_MODULES) {
    for (const action of mod.actions) {
      list.push({
        name: `${mod.key}.${action}`,
        module: mod.key,
        action,
        description: `${ACTION_LABELS[action] || action} ${mod.label}`,
      });
    }
  }
  return list;
}

export function getModulePermissions(moduleKey) {
  const mod = PERMISSION_MODULES.find((m) => m.key === moduleKey);
  if (!mod) return [`${moduleKey}.view`];
  return mod.actions.map((a) => `${moduleKey}.${a}`);
}

/**
 * Maps every admin UI route prefix to its module & exact action permissions.
 */
export const ADMIN_ROUTE_RULES = [
  // Dedicated sub-routes (strict action checks)
  { prefix: '/admin/users/create', anyOf: ['users.create'] },
  { prefix: '/admin/users/', anyOf: ['users.view'], editSuffix: ['users.edit'] },
  { prefix: '/admin/users', anyOf: ['users.view'] },

  { prefix: '/admin/roles/create', anyOf: ['roles.create'] },
  { prefix: '/admin/roles/', anyOf: ['roles.view'], editSuffix: ['roles.edit'] },
  { prefix: '/admin/roles', anyOf: ['roles.view'] },

  { prefix: '/admin/permissions/create', anyOf: ['permissions.create'] },
  { prefix: '/admin/permissions/', anyOf: ['permissions.view'], editSuffix: ['permissions.edit'] },
  { prefix: '/admin/permissions', anyOf: ['permissions.view'] },

  // Dashboard items
  { prefix: '/admin/tags', module: 'tags' },
  { prefix: '/admin/enquiries', module: 'enquiries' },
  { prefix: '/admin/services', module: 'services' },
  { prefix: '/admin/subservices', module: 'services' },
  { prefix: '/admin/career-applications', module: 'career_applications' },
  { prefix: '/admin/career', module: 'career' },
  { prefix: '/admin/blogs', module: 'blogs' },
  { prefix: '/admin/contact-details', module: 'contact_details' },
  { prefix: '/admin/our-team', module: 'team' },
  { prefix: '/admin/packages', module: 'packages' },
  { prefix: '/admin/package-features', module: 'packages' },
  { prefix: '/admin/projects', module: 'projects' },
  { prefix: '/admin/gallery', module: 'gallery' },
  { prefix: '/admin/instagram-reels', module: 'instagram_reels' },

  // Home Page items
  { prefix: '/admin/hero-videos', module: 'hero_section' },
  { prefix: '/admin/home-about', module: 'home_about' },
  { prefix: '/admin/technologies', module: 'technologies' },
  { prefix: '/admin/faqs', module: 'faqs' },
  { prefix: '/admin/vision-mission', module: 'vision_mission' },
  { prefix: '/admin/creatives', module: 'creatives' },
  { prefix: '/admin/graphics-logo', module: 'graphics_logo' },
  { prefix: '/admin/home-projects', module: 'home_projects' },

  // SEO Page items
  { prefix: '/admin/seo-services', module: 'seo_services' },
  { prefix: '/admin/seo-highlights', module: 'seo_highlights' },
  { prefix: '/admin/seo-forms', module: 'seo_forms' },
  { prefix: '/admin/seo-processes', module: 'seo_processes' },
  { prefix: '/admin/seo-digital', module: 'seo_digital' },
  { prefix: '/admin/seo-optimization', module: 'seo_optimization' },
  { prefix: '/admin/seo-strategy', module: 'seo_strategy' },

  // Development Page items
  { prefix: '/admin/dev-commerce', module: 'dev_commerce' },
  { prefix: '/admin/dev-cornerstone', module: 'dev_cornerstone' },
  { prefix: '/admin/dev-innovation', module: 'dev_innovation' },
  { prefix: '/admin/dev-maintain', module: 'dev_maintain' },
  { prefix: '/admin/dev-step', module: 'dev_step' },

  // Google Campaigns items
  { prefix: '/admin/google-campaigns', module: 'google_campaigns' },
  { prefix: '/admin/google-media', module: 'google_media' },
  { prefix: '/admin/google-ppc', module: 'google_ppc' },

  // Social Media Page items
  { prefix: '/admin/smm-facebook', module: 'smm_facebook' },
  { prefix: '/admin/smm-benefit', module: 'smm_benefit' },
  { prefix: '/admin/smm-youtube', module: 'smm_youtube' },
  { prefix: '/admin/social-service', module: 'social_service' },

  // City Pages items
  { prefix: '/admin/cities', module: 'cities' },
  { prefix: '/admin/approaches', module: 'approaches' },
  { prefix: '/admin/strategic-approaches', module: 'strategic_approaches' },
  { prefix: '/admin/city-services', module: 'city_services' },
  { prefix: '/admin/pricing-sections', module: 'pricing_sections' },
  { prefix: '/admin/how-we-works', module: 'how_we_works' },
  { prefix: '/admin/city-projects', module: 'city_projects' },
  { prefix: '/admin/why-choose-us', module: 'why_choose_us' },
  { prefix: '/admin/city-faqs', module: 'city_faqs' },
  { prefix: '/admin/city-testimonials', module: 'city_testimonials' },
];

export function isSuperAdminUser(user) {
  if (!user || !Array.isArray(user.roles)) return false;
  return user.roles.some((r) => String(r).toLowerCase() === 'super admin');
}

export function hasPermission(user, permission) {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  if (!permission) return true;
  return Array.isArray(user.permissions) && user.permissions.includes(permission);
}

export function hasAnyPermission(user, permissions = []) {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  if (!Array.isArray(permissions) || permissions.length === 0) return true;
  return permissions.some((p) => hasPermission(user, p));
}

export function hasModuleAccess(user, moduleKey) {
  return hasAnyPermission(user, getModulePermissions(moduleKey));
}

export function getRequiredPermissionsForPath(pathname) {
  if (!pathname || pathname === '/admin/login') return null;
  if (pathname === '/admin') return ['dashboard.view'];

  for (const rule of ADMIN_ROUTE_RULES) {
    if (pathname.startsWith(rule.prefix)) {
      if (rule.editSuffix && pathname.endsWith('/edit')) {
        return rule.editSuffix;
      }
      if (rule.anyOf) return rule.anyOf;
      if (rule.module) return getModulePermissions(rule.module);
    }
  }
  return ['dashboard.view'];
}

export function canAccessAdminPath(user, pathname) {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  const required = getRequiredPermissionsForPath(pathname);
  if (!required) return true;
  return hasAnyPermission(user, required);
}
