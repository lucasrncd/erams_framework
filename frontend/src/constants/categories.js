/**
 * Centralized Research Category Taxonomy & Abbreviation Mapping
 * 
 * Defines the 5 official categories with full titles and shortened abbreviations
 * for red/maroon capsule badges and dropdown filters.
 */

export const RESOURCE_CATEGORIES = [
  {
    id: "mis-automation",
    full: "Management Information Systems (MIS) & Organizational Automation",
    short: "MIS & Automation",
  },
  {
    id: "ai-ml-vision",
    full: "Artificial Intelligence (AI), Machine Learning & Computer Vision",
    short: "AI / ML & Vision",
  },
  {
    id: "ecommerce-pos",
    full: "E-Commerce, Point of Sale (POS) & Online Booking/Service Platforms",
    short: "E-Commerce & POS",
  },
  {
    id: "iot-robotics",
    full: "Internet of Things (IoT), Robotics, Biometrics & Geolocation Systems",
    short: "IoT & Robotics",
  },
  {
    id: "media-gamedev-arvr",
    full: "Interactive Media, E-Learning, Game Development & AR/VR",
    short: "Media & AR/VR",
  },
];

/**
 * Helper to lookup shortened category badge label by full name, short name, or ID
 * @param {string} categoryValue
 * @returns {string}
 */
export const getCategoryBadge = (categoryValue) => {
  if (!categoryValue) return "";
  const match = RESOURCE_CATEGORIES.find(
    (c) => c.full === categoryValue || c.short === categoryValue || c.id === categoryValue
  );
  return match ? match.short : categoryValue;
};

/**
 * Helper to lookup full category object by full name, short name, or ID
 * @param {string} categoryValue
 * @returns {object|undefined}
 */
export const getCategory = (categoryValue) => {
  if (!categoryValue) return undefined;
  return RESOURCE_CATEGORIES.find(
    (c) => c.full === categoryValue || c.short === categoryValue || c.id === categoryValue
  );
};

/**
 * Robust matcher to verify if a resource's category matches a selected filter value.
 * Handles matching whether filtered by full category name, short name, or ID.
 * @param {string} resourceCategory
 * @param {string} filterValue
 * @returns {boolean}
 */
export const matchesCategory = (resourceCategory, filterValue) => {
  if (!filterValue || filterValue === "All Categories" || filterValue === "All") {
    return true;
  }
  if (!resourceCategory) return false;
  if (resourceCategory === filterValue) return true;

  const filterCat = getCategory(filterValue);
  const resCat = getCategory(resourceCategory);

  if (filterCat && resCat) {
    return filterCat.id === resCat.id;
  }

  // Fallback direct case-insensitive string comparison
  return resourceCategory.toLowerCase() === filterValue.toLowerCase();
};
