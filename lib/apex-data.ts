import type { StaticImageData } from 'next/image';
import heroImg from '@/src/assets/images/apex_hero_industrial_1795950848241.jpg';
import textilesImg from '@/src/assets/images/division_textiles_apparel_1795950848115.jpg';
import foodImg from '@/src/assets/images/division_food_seafood_1795950849002.jpg';
import agroImg from '@/src/assets/images/division_agro_science_1795950848852.jpg';
import diversifiedImg from '@/src/assets/images/division_chemicals_energy_1795950849491.jpg';

export type DivisionId = 'textiles' | 'foods' | 'agro' | 'diversified';

export interface SubsidiaryCompany {
  id: string;
  name: string;
  established?: string;
  focus: string;
  description: string;
  capabilities: string[];
  websiteUrl?: string;
  isPublicListed?: boolean;
}

export interface BusinessDivision {
  id: DivisionId;
  indexLabel: string;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  markets: string;
  image: StaticImageData;
  imageAlt: string;
  companies: SubsidiaryCompany[];
}

export interface KeyStrength {
  value: string;
  label: string;
  context: string;
}

export interface SustainabilityPillar {
  index: string;
  title: string;
  summary: string;
  highlights: string[];
}

export interface CertificationItem {
  name: string;
  scope: string;
  url: string;
}

export interface CorporateVideo {
  id: string;
  youtubeId: string;
  title: string;
  category: string;
  duration: string;
  description: string;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string | StaticImageData;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export const HERO_IMAGE = heroImg;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'corporate',
    title: 'Apex Holdings Limited',
    subtitle: 'Diversified Management & Export Manufacturing Group · Dhaka, Bangladesh',
    image: '/images/hero-tower.jpg',
    imageAlt: 'Modern glass corporate tower against a bright blue sky representing Apex Holdings Limited',
    ctaLabel: 'Explore Our Businesses',
    ctaHref: '#divisions',
  },
  {
    id: 'foods',
    title: 'A Standard in the Food Business',
    subtitle: '100% export-oriented frozen seafood processing and ready-to-eat food manufacturing',
    image: foodImg,
    imageAlt: 'Ultra-clean stainless steel frozen seafood inspection and cold-chain export packaging line',
    ctaLabel: 'Explore Food Division',
    ctaHref: '#divisions',
  },
  {
    id: 'textiles',
    title: 'A Pioneer in the Textile Business',
    subtitle: 'Vertically integrated knitwear, intimate apparel, yarn dyeing, and textile printing',
    image: textilesImg,
    imageAlt: 'Modern circular knitting machines and sustainable cotton fabric rolls inside an Apex Textile facility',
    ctaLabel: 'Explore Textile Division',
    ctaHref: '#divisions',
  },
  {
    id: 'agro',
    title: 'An Innovator in the Agricultural Business',
    subtitle: 'Organic soybean cultivation, biofertilizers, biopesticides, and farmer agriscience',
    image: agroImg,
    imageAlt: 'Agronomists inspecting sunlit organic soybean research plots with drip irrigation',
    ctaLabel: 'Explore Agro Division',
    ctaHref: '#divisions',
  },
  {
    id: 'diversified',
    title: 'Expanding Our Diversified Businesses',
    subtitle: 'Specialty textile and leather auxiliaries alongside commercial solar and biogas energy',
    image: diversifiedImg,
    imageAlt: 'Specialty chemical R&D laboratory and biological water treatment plant beside solar arrays',
    ctaLabel: 'Explore Diversified Division',
    ctaHref: '#divisions',
  },
];

export const KEY_STRENGTHS: KeyStrength[] = [
  {
    value: '22,000+',
    label: 'Workforce Members',
    context: 'Across manufacturing plants & corporate offices',
  },
  {
    value: '15+',
    label: 'Business Concerns',
    context: 'Coordinated under central group governance',
  },
  {
    value: '6',
    label: 'Export-Oriented Units',
    context: 'Serving North America, EU & global markets',
  },
  {
    value: '2',
    label: 'Public Listed Entities',
    context: 'Listed on Bangladesh capital markets',
  },
];

export const BUSINESS_DIVISIONS: BusinessDivision[] = [
  {
    id: 'textiles',
    indexLabel: '01.',
    title: 'Textile & Apparel Division',
    shortTitle: 'Textiles & Apparel',
    tagline: 'Vertically integrated knitwear, intimate apparel, yarn dyeing & printing',
    summary:
      '100% export-oriented composite textile and garment operations supplying major retail chains across Europe and North America with in-house fabric engineering.',
    markets: 'European Union · North America · Global Retail',
    image: textilesImg,
    imageAlt: 'Modern circular knitting machines and sustainable cotton fabric rolls inside an Apex Textile facility',
    companies: [
      {
        id: 'afwl',
        name: 'Apex Fashion Wear Limited (AFWL)',
        focus: '900,000 sq. ft. Knit Garment Complex',
        description:
          'Modern 900,000 square foot facility engineered to manufacture 100% export-quality knit garments for infants, children, and women using in-house and buyer-specified fabrics.',
        capabilities: [
          'Collaborative design & buyer technical packs',
          'In-house knit fabric production & cutting',
          'Infant, childrenswear & womenswear lines',
        ],
        websiteUrl: 'https://www.apexfashionwear.com/',
      },
      {
        id: 'askml',
        name: 'Apex Spinning & Knitting Mills Limited',
        focus: 'Vertically Integrated Knitwear',
        description:
          'Vertically integrated knit garment manufacturer specializing in infant, children, and women’s apparel produced from vertically sourced in-house fabrics.',
        capabilities: [
          'Spinning, knitting & finishing integration',
          'High-volume export compliance',
          'Strict quality assurance testing',
        ],
        websiteUrl: 'https://www.apexknitting.com/',
        isPublicListed: true,
      },
      {
        id: 'all',
        name: 'Apex Lingerie Limited',
        established: 'Est. 1999',
        focus: 'Intimate Apparel Vertical Setup',
        description:
          'Incorporated in 1999 as a fully vertical setup specializing in high-precision intimate apparel with dedicated social welfare programs and timely global delivery.',
        capabilities: [
          'Precision intimate apparel stitching',
          'Dedicated vertical trim & elastic sourcing',
          'Long-term EU/US retail partnerships',
        ],
        websiteUrl: 'https://www.apexlingerie.com/',
      },
      {
        id: 'atpml',
        name: 'Apex Textile Printing Mills Limited',
        focus: '14+ Years Supplying EU & North America',
        description:
          '100% export-oriented textile printing and garment enterprise supplying leading retail groups in the European Union and North America with consistent quality.',
        capabilities: [
          'Rotary & sublimation textile printing',
          'ZDHC-compliant dyestuff & chemistry',
          'High-fastness specialty finishes',
        ],
        websiteUrl: 'https://www.apextextileprinting.com/',
      },
      {
        id: 'aydl',
        name: 'Apex Yarn Dyeing Limited',
        focus: 'Precision Yarn & Thread Dyeing',
        description:
          'Specialized yarn dyeing and sewing thread unit supporting group textile mills and external apparel exporters with color-consistent, energy-efficient dye houses.',
        capabilities: [
          'IFC PaCT energy-optimized dye baths',
          'Automated color-matching lab',
          'Industrial sewing threads & dyed yarns',
        ],
        websiteUrl: 'https://www.apexthreads.com/',
      },
    ],
  },
  {
    id: 'foods',
    indexLabel: '02.',
    title: 'Food & Frozen Seafood Division',
    shortTitle: 'Food Processing',
    tagline: 'Export-grade frozen seafood processing & ready-to-eat convenience foods',
    summary:
      'Asia-leading cold-chain seafood processing and modern convenience food manufacturing engineered for strict international food safety standards.',
    markets: 'USA · Europe · Middle East · Domestic Retail',
    image: foodImg,
    imageAlt: 'Ultra-clean stainless steel frozen seafood inspection and cold-chain export packaging line',
    companies: [
      {
        id: 'afl',
        name: 'Apex Foods Limited (AFL)',
        established: 'Inc. 1979',
        focus: 'Bangladesh’s Largest Frozen Seafood Exporter',
        description:
          'Incorporated on 21 March 1979, AFL is a 100% export-oriented value-added shrimp processing company operating one of Asia’s most modern cold-chain seafood facilities.',
        capabilities: [
          'IQF & block frozen value-added shrimp',
          'Automated freezing & cold storage systems',
          'Traceable international export compliance',
        ],
        websiteUrl: 'https://www.apexfoods.com/',
        isPublicListed: true,
      },
      {
        id: 'acfl',
        name: 'Apex Convenience Foods Limited',
        focus: 'Ready-to-Eat & Convenience Food Venture',
        description:
          'Market-researched food and beverage manufacturing venture serving domestic consumers while scaling ready-to-eat export lines for the USA, Europe, and the Middle East.',
        capabilities: [
          'Ready-to-eat culinary product lines',
          'Hygienic automated food packaging',
          'Export readiness for North America & MENA',
        ],
      },
    ],
  },
  {
    id: 'agro',
    indexLabel: '03.',
    title: 'Agro & Agriscience Division',
    shortTitle: 'Agro & Bio',
    tagline: 'Sustainable crop inputs, organic soybean cultivation & bio-fertilizers',
    summary:
      'Research-driven agricultural enterprises advancing soil health, biological crop protection, and domestic soybean production across Bangladesh.',
    markets: 'National Agribusiness · Sustainable Farming Networks',
    image: agroImg,
    imageAlt: 'Agronomists inspecting sunlit organic soybean research plots with drip irrigation',
    companies: [
      {
        id: 'aal',
        name: 'Apex Agriscience Limited',
        focus: 'Farmer Empowerment & Crop Solutions',
        description:
          'Agricultural enterprise dedicated to enriching the livelihoods of growers and consumers through high-yield seeds, agronomy advisory, and sustainable supply chains.',
        capabilities: [
          'Field agronomy & farmer extension programs',
          'Quality agricultural input distribution',
          'National food-security initiatives',
        ],
        websiteUrl: 'https://apexagriscience.com/',
      },
      {
        id: 'aosil',
        name: 'Apex Organic Soya Industries Limited',
        established: 'Since 2012',
        focus: 'Soybean & Cereal Crop Expansion',
        description:
          'Innovation-driven agricultural producer scaling soybean and cereal cultivation since 2012 with dedicated farming teams to build a domestic soybean industry.',
        capabilities: [
          'Large-scale contract soybean farming',
          'Raw material supply for agro-processing',
          'Sustainable crop rotation practices',
        ],
        websiteUrl: 'https://apexorganicsoya.com/',
      },
      {
        id: 'abbl',
        name: 'Apex Biofertilizers & Biopesticides Ltd.',
        focus: 'Biological Agricultural Inputs & R&D',
        description:
          'State-of-the-art R&D, manufacturing, and testing infrastructure producing eco-friendly biofertilizers and biopesticides that replace harsh chemical inputs.',
        capabilities: [
          'Microbiological R&D & QA laboratory',
          'Residue-free crop protection formulas',
          'Technical agronomy support for growers',
        ],
        websiteUrl: 'https://www.apexbiofertilizer.com/',
      },
    ],
  },
  {
    id: 'diversified',
    indexLabel: '04.',
    title: 'Diversified Industries Division',
    shortTitle: 'Chemicals & Energy',
    tagline: 'Specialty textile & leather auxiliaries and commercial solar energy',
    summary:
      'Industrial B2B chemical formulation and grid/off-grid renewable solar & biogas infrastructure driving cleaner domestic manufacturing.',
    markets: 'Industrial Textiles · Leather Processing · Clean Energy',
    image: diversifiedImg,
    imageAlt: 'Specialty chemical R&D laboratory and biological water treatment plant beside solar arrays',
    companies: [
      {
        id: 'mbl',
        name: 'Matex Bangladesh Limited (MBL)',
        established: 'Since 1994',
        focus: 'Specialty Textile & Leather Auxiliaries',
        description:
          'Producing and supplying high-performance textile and leather specialty chemicals since 1994, advancing sustainable formulations for export factories.',
        capabilities: [
          'Active textile & leather chemical auxiliaries',
          'ZDHC-aligned green formulation R&D',
          'On-site technical application support',
        ],
      },
      {
        id: 'arel',
        name: 'Apex Renewable Energy Limited',
        focus: 'Commercial Solar & Biogas Systems',
        description:
          'Designing and implementing commercial, residential, and public-sector off-grid and grid-connected solar and biogas systems alongside international NGOs.',
        capabilities: [
          'Grid-tied industrial rooftop solar',
          'Off-grid solar & biogas installations',
          'Turnkey engineering & NGO energy projects',
        ],
      },
    ],
  },
];

export const SUSTAINABILITY_PILLARS: SustainabilityPillar[] = [
  {
    index: '01.',
    title: 'Environmental & Water Stewardship',
    summary:
      'Operating one of Bangladesh’s largest privately-owned biological Effluent Treatment Plants (ETP) to research and recycle industrial wastewater.',
    highlights: [
      'ZDHC (Zero Discharge of Hazardous Chemicals) chemical compliance',
      'Singeing and sublimation processes to minimize dye and chemical waste',
      'IFC PaCT energy-conservation program across dyeing houses',
    ],
  },
  {
    index: '02.',
    title: 'Circular Materials & Energy Efficiency',
    summary:
      'Converting pre-consumer manufacturing waste into new fibers while modernizing factory floors for lower energy intensity.',
    highlights: [
      'Global Recycle Standard (GRS) third-party audited recycling workflows',
      'Production with bamboo fiber, recycled polyester, and ocean plastic',
      'LED retrofits, clutch-to-servo motors, and waste-heat cooling recovery',
    ],
  },
  {
    index: '03.',
    title: 'Fair Wages & Workforce Welfare',
    summary:
      'Mainstreaming corporate social responsibility into everyday operations through ILO-aligned compensation and family support.',
    highlights: [
      'Fair Wage Method co-developed with the International Labor Organization (ILO)',
      'Certified on-premises daycare centers, medical care, and staff transport',
      '1,000+ trees planted annually plus financial literacy & nutrition training',
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { name: 'GOTS', scope: 'Organic Textile Standard', url: 'https://www.global-standard.org/' },
  { name: 'BSCI', scope: 'Social Compliance', url: 'https://www.siscertifications.com/bsci-certification' },
  { name: 'FSC', scope: 'Forest Stewardship', url: 'https://fsc.org/en' },
  { name: 'SMETA', scope: 'Sedex Ethical Trade Audit', url: 'https://www.sedex.com/our-services/smeta-audit/' },
  { name: 'OEKO-TEX', scope: 'Standard 100 Safety', url: 'https://www.oeko-tex.com/en/' },
  { name: 'Control Union', scope: 'Supply Chain Certification', url: 'https://certifications.controlunion.com/' },
  { name: 'IDFL', scope: 'Textile & Down Testing', url: 'https://idfl.com/' },
  { name: 'Sedex', scope: 'Responsible Sourcing', url: 'https://www.sedex.com/' },
];

export const CORPORATE_VIDEOS: CorporateVideo[] = [
  {
    id: 'atpml-intro',
    youtubeId: 'fT5NoRSHkRI',
    title: 'Introduction to the Apex Textile Complex',
    category: 'Manufacturing Operations',
    duration: '04:18',
    description:
      'A guided walkthrough of vertically integrated knitting, dyeing, printing, and apparel assembly across our export textile complex.',
  },
  {
    id: 'corporate-doc',
    youtubeId: 'DU-WkkxjeIE',
    title: 'Apex Holdings Limited — Corporate Documentary',
    category: 'Group Profile',
    duration: '06:42',
    description:
      'Tracing four decades of export growth from 1980 to our current multi-sector portfolio spanning foods, textiles, agro, and clean energy.',
  },
  {
    id: 'workplace-safety',
    youtubeId: 'ZsHSrAHeMY4',
    title: 'Workplace Health & Safety Protocols',
    category: 'Workforce Welfare',
    duration: '03:15',
    description:
      'Overview of WHO-aligned occupational health practices, medical facilities, and factory floor safety standards across group plants.',
  },
];

export const CAREER_CATEGORIES = [
  'Accounting / Finance',
  'Agro (Plant / Animal / Fisheries)',
  'Commercial / Supply Chain',
  'Design / Creative',
  'Engineer / Architect',
  'Garments / Textile',
  'HR / Org. Development',
  'IT / Telecommunication',
  'Law / Legal',
  'Marketing / Sales',
  'Production / Operation',
  'Research / Consultancy',
  'Secretary / Receptionist',
  'Security / Support Service',
] as const;

export const CONTACT_INFO = {
  company: 'Apex Holdings Limited',
  address: '18 Gulshan Avenue, Shanta Skymark, Gulshan, Dhaka-1212, Bangladesh',
  email: 'info@apexholdings.com',
  phones: ['+880 9606669988', '+88-02-9861685', '+88-02-8810850'],
  hours: 'Sat – Thu, 08:00 AM – 04:30 PM',
  socials: {
    linkedin: 'https://www.linkedin.com/company/apex-holdings-limited-bangladesh/',
    facebook: 'https://www.facebook.com/apexholdingsltd',
    instagram: 'https://www.instagram.com/apexholdingsltd/',
  },
};
