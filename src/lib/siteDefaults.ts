/**
 * Default values for the `site-settings` and `navigation` globals, taken from the approved
 * prototype (plan/appendix-data-inventory.md section B). They seed the CMS fields and act as the
 * fallback if the database cannot be read, so the shell never renders empty.
 * Editors change the live values in the admin.
 */

export type BrandLogoKey = 'energy' | 'mep' | 'om' | 'hospitality' | 'poultry'

export type SocialPlatform = 'linkedin' | 'facebook' | 'instagram'

export const brandLogos: Record<BrandLogoKey, string> = {
  energy: '/brand/cems-energy.png',
  mep: '/brand/cems-mep.png',
  om: '/brand/cems-om.png',
  hospitality: '/brand/cems-hospitality.png',
  poultry: '/brand/cems-poultry.png',
}

export const siteSettingsDefaults = {
  companyName: 'Creative Engineering & Management Services (CEMS)',
  shortName: 'CEMS',
  addressLines: 'Tasneem Plaza, 7th floor, Office 7/3\nFakhr-e-Alam Road, Peshawar Cantt',
  email: 'connect@cemsglobal.org',
  phoneDisplay: '091 7086780',
  phoneHref: '+92917086780',
  locationLine: 'Peshawar, Pakistan',
  socials: [
    {
      platform: 'linkedin' as SocialPlatform,
      url: 'https://www.linkedin.com/company/creative-engineering-and-management-service-s/',
    },
    {
      platform: 'facebook' as SocialPlatform,
      url: 'https://www.facebook.com/profile.php?id=61555837779068',
    },
    { platform: 'instagram' as SocialPlatform, url: 'https://www.instagram.com/cems_2019/' },
  ],
  florid: {
    title: 'Florid Hotel Kalam',
    pageLabel: 'Visit the hotel page',
    pageHref: '/businesses/hospitality',
    websiteLabel: 'floridhotels.com',
    websiteUrl: 'https://www.floridhotels.com',
    phoneDisplay: '0315 2006466',
    phoneHref: '+923152006466',
    email: 'inquiries@floridhotels.com',
  },
}

export const navigationDefaults = {
  leadingLinks: [
    { label: 'Home', href: '/' },
    { label: 'About us', href: '/about' },
    { label: 'Our team', href: '/team' },
  ],
  businessesLabel: 'Businesses',
  businessMenu: [
    {
      label: 'CEMS Energy',
      href: '/businesses/energy',
      logoKey: 'energy' as BrandLogoKey,
      subtitle: 'Solar, energy efficiency, hydropower',
    },
    {
      label: 'CEMS MEP',
      href: '/businesses/mep',
      logoKey: 'mep' as BrandLogoKey,
      subtitle: 'Building services design and supervision',
    },
    {
      label: 'CEMS O&M',
      href: '/businesses/om',
      logoKey: 'om' as BrandLogoKey,
      subtitle: 'Operation and maintenance of critical infrastructure',
    },
    {
      label: 'CEMS Hospitality',
      href: '/businesses/hospitality',
      logoKey: 'hospitality' as BrandLogoKey,
      subtitle: 'Florid Hotel Kalam',
    },
    {
      label: 'CEMS Poultry',
      href: '/businesses/poultry',
      logoKey: 'poultry' as BrandLogoKey,
      subtitle: 'Broiler production and food security',
    },
  ],
  trailingLinks: [
    { label: 'Projects', href: '/projects' },
    { label: 'Contact', href: '/contact' },
  ],
  cta: { label: 'Start a project', href: '/contact#enquiry' },
  footerCompanyLinks: [
    { label: 'About us', href: '/about' },
    { label: 'Our team', href: '/team' },
    { label: 'Projects', href: '/projects' },
    { label: 'Recognition', href: '/#recognition' },
    { label: 'Contact us', href: '/contact' },
  ],
}
