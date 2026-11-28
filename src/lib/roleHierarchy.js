/**
 * Utility: Role Hierarchy Sorting
 * 
 * Sorts roles by hierarchy of power:
 * 1. Super Admin is always pinned at the top.
 * 2. Roles with more permissions get higher hierarchy rank (descending order by permissions count).
 * 3. Ties broken alphabetically by role name.
 */
export function sortRolesHierarchically(items = []) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const getName = (r) => (r.role_name !== undefined ? r.role_name : r.name || "");
  const isSuper = (r) => Boolean(r.is_super_admin || getName(r).toLowerCase() === "super admin");

  const getPermCount = (r) => {
    if (r.permissions_count !== undefined && r.permissions_count !== null) {
      return Number(r.permissions_count) || 0;
    }
    if (Array.isArray(r.permissions)) {
      return r.permissions.length;
    }
    if (r.permissions instanceof Set) {
      return r.permissions.size;
    }
    return 0;
  };

  return [...items].sort((a, b) => {
    // 1. Super Admin always pinned at the top
    const isSuperA = isSuper(a);
    const isSuperB = isSuper(b);
    if (isSuperA && !isSuperB) return -1;
    if (!isSuperA && isSuperB) return 1;

    // 2. More permissions = higher hierarchy rank
    const permA = getPermCount(a);
    const permB = getPermCount(b);
    if (permA !== permB) {
      return permB - permA; // Descending: higher permissions first
    }

    // 3. Alphabetical tie-breaker
    return getName(a).localeCompare(getName(b));
  });
}

export default sortRolesHierarchically;
