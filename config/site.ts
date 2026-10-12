export const siteConfig = {
  name: "ERIC MAVORA INC",
  tagline: "Garden Seeds & Starter Kits",
  description: "Non-GMO seeds, starter kits, and garden supplies for home growers. Vegetable seeds, herb seeds, flower seeds, tools, and grow supplies.",
  url: "https://ericmavora.com",
  email: "support@ericmavora.com",
  
  address: { street: "98 N 900 W", city: "Provo", state: "UT", zip: "84601", country: "United States" },
  shipping: { freeThreshold: 75, standardRate: 7.95, expeditedRate: 19.95, overnightRate: 34.95 },
  legal: { companyName: "ERIC MAVORA INC", state: "Utah", governingLaw: "State of Utah, United States of America" },
  returnsWindowDays: 7,
};

export const categories = [
  { id: "vegetable-seeds", slug: "vegetable-seeds", name: "Vegetable Seeds", description: "Heirloom and hybrid seeds for home vegetable gardens — tomatoes, peppers, lettuce, squash, and more" },
  { id: "herb-seeds", slug: "herb-seeds", name: "Herb Seeds", description: "Culinary and medicinal herb seeds — basil, cilantro, mint, lavender, rosemary, and more" },
  { id: "flower-seeds", slug: "flower-seeds", name: "Flower Seeds", description: "Annual and perennial flower seeds for cutting gardens and pollinator habitat" },
  { id: "starter-kits", slug: "starter-kits", name: "Starter Kits", description: "All-in-one grow kits with seeds, soil discs, and containers for beginners" },
  { id: "garden-tools", slug: "garden-tools", name: "Garden Tools", description: "Hand tools, pruners, trowels, and planting accessories for the home gardener" },
  { id: "grow-supplies", slug: "grow-supplies", name: "Grow Supplies", description: "Potting mix, compost bins, grow lights, planters, and essential growing accessories" },
];

export const navLinks = [
  { label: "Vegetables", href: "/shop?cat=vegetable-seeds", mega: false },
  { label: "Herbs", href: "/shop?cat=herb-seeds", mega: false },
  { label: "Flowers", href: "/shop?cat=flower-seeds", mega: false },
  { label: "Kits", href: "/shop?cat=starter-kits", mega: false },
  { label: "Shop All", href: "/shop", mega: false },
  { label: "About", href: "/about", mega: false },
];
