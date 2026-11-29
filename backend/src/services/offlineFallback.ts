import type { Request, Response } from 'express';
import { contactInquiryPublicSchema } from '../validators/schemas';

const OFFLINE_HERO_SLIDES = [
  {
    _id: 'corporate',
    title: 'Apex Holdings Limited',
    subtitle: 'Diversified Management & Export Manufacturing Group · Dhaka, Bangladesh',
    description:
      'Coordinating 15+ export-oriented manufacturing and industrial enterprises across Bangladesh since 1980.',
    backgroundImage: '/images/hero-tower.jpg',
    ctaLabel: 'Explore Our Businesses',
    ctaHref: '#divisions',
    order: 0,
    isEnabled: true,
    isActive: true,
    autoplayEnabled: true,
    autoplayIntervalMs: 6000,
    transitionDurationMs: 500,
  },
  {
    _id: 'foods',
    title: 'A Standard in the Food Business',
    subtitle: '100% export-oriented frozen seafood processing and ready-to-eat food manufacturing',
    description:
      'Operating one of Asia’s most modern cold-chain shrimp processing plants under Apex Foods Limited.',
    backgroundImage: '/images/division-foods.jpg',
    ctaLabel: 'Explore Food Division',
    ctaHref: '/divisions/food-frozen-seafood-division',
    order: 1,
    isEnabled: true,
    isActive: false,
  },
  {
    _id: 'textiles',
    title: 'A Pioneer in the Textile Business',
    subtitle: 'Vertically integrated knitwear, intimate apparel, yarn dyeing, and textile printing',
    description:
      'Supplying leading EU and North American retail brands with certified sustainable knit garments.',
    backgroundImage: '/images/division-textiles.jpg',
    ctaLabel: 'Explore Textile Division',
    ctaHref: '/divisions/textile-apparel-division',
    order: 2,
    isEnabled: true,
    isActive: false,
  },
  {
    _id: 'agro',
    title: 'An Innovator in the Agricultural Business',
    subtitle: 'Organic soybean cultivation, biofertilizers, biopesticides, and farmer agriscience',
    description:
      'Scaling biological crop inputs and sustainable agricultural extension across Bangladesh.',
    backgroundImage: '/images/division-agro.jpg',
    ctaLabel: 'Explore Agro Division',
    ctaHref: '/divisions/agro-agriscience-division',
    order: 3,
    isEnabled: true,
    isActive: false,
  },
  {
    _id: 'diversified',
    title: 'Expanding Our Diversified Businesses',
    subtitle: 'Specialty textile and leather auxiliaries alongside commercial solar and biogas energy',
    description:
      'Advancing cleaner domestic production through specialty chemicals and renewable energy systems.',
    backgroundImage: '/images/division-chemicals.jpg',
    ctaLabel: 'Explore Diversified Division',
    ctaHref: '/divisions/diversified-industries-division',
    order: 4,
    isEnabled: true,
    isActive: false,
  },
];

export const OFFLINE_CATEGORIES = [
  {
    _id: 'cat-apparel',
    name: 'Knit Apparel & Textiles',
    slug: 'knit-apparel-textiles',
    description: 'Export-grade knitwear, intimate apparel, dyed yarns, and printed fabrics.',
    order: 0,
    isPublished: true,
  },
  {
    _id: 'cat-seafood',
    name: 'Frozen Seafood & Convenience Foods',
    slug: 'frozen-seafood-convenience',
    description: 'Value-added IQF shrimp and ready-to-eat culinary exports.',
    order: 1,
    isPublished: true,
  },
  {
    _id: 'cat-agro',
    name: 'Bio-Inputs & Agronomy',
    slug: 'bio-inputs-agronomy',
    description: 'Organic fertilizers, biopesticides, and soybean harvests.',
    order: 2,
    isPublished: true,
  },
  {
    _id: 'cat-chem',
    name: 'Specialty Auxiliaries & Solar',
    slug: 'specialty-auxiliaries-solar',
    description: 'ZDHC textile auxiliaries and renewable energy hardware.',
    order: 3,
    isPublished: true,
  },
];

interface OfflineSubsidiary {
  _id: string;
  divisionId: string;
  name: string;
  slug: string;
  established?: string;
  focus: string;
  description: string;
  websiteUrl?: string;
  factoryInfo?: string;
  productionCapacity?: string;
  certifications?: string[];
  capabilities: string[];
  isPublicListed?: boolean;
}

interface OfflineDivision {
  _id: string;
  name: string;
  slug: string;
  indexLabel: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  description: string;
  markets: string;
  coverImage: string;
  isFeatured: boolean;
  order: number;
  isPublished: boolean;
  companies: OfflineSubsidiary[];
}

export const OFFLINE_DIVISIONS: OfflineDivision[] = [
  {
    _id: 'offline-division-0',
    name: 'Textile & Apparel Division',
    slug: 'textile-apparel-division',
    indexLabel: '01.',
    shortTitle: 'Textiles & Apparel',
    tagline: 'Vertically integrated knitwear, intimate apparel, yarn dyeing & printing',
    summary:
      '100% export-oriented composite textile and garment operations supplying major retail chains across Europe and North America with in-house fabric engineering.',
    description:
      'Spanning spinning, knitting, yarn dyeing, rotary/sublimation printing, and finished apparel assembly across multiple ISO and OEKO-TEX certified facilities.',
    markets: 'European Union · North America · Global Retail',
    coverImage: '/images/division-textiles.jpg',
    isFeatured: true,
    order: 0,
    isPublished: true,
    companies: [
      {
        _id: 'sub-0-0',
        divisionId: 'offline-division-0',
        name: 'Apex Fashion Wear Limited (AFWL)',
        slug: 'apex-fashion-wear-limited',
        focus: '900,000 sq. ft. Knit Garment Complex',
        description:
          'Modern 900,000 square foot facility engineered to manufacture 100% export-quality knit garments for infants, children, and women using in-house and buyer-specified fabrics.',
        websiteUrl: 'https://www.apexfashionwear.com/',
        factoryInfo: '900,000 sq. ft. composite green apparel building',
        productionCapacity: 'High-volume multi-line knit garment export',
        certifications: ['GOTS', 'BSCI', 'OEKO-TEX', 'GRS'],
        capabilities: [
          'Collaborative design & buyer technical packs',
          'In-house knit fabric production & cutting',
          'Infant, childrenswear & womenswear lines',
        ],
      },
      {
        _id: 'sub-0-1',
        divisionId: 'offline-division-0',
        name: 'Apex Spinning & Knitting Mills Limited',
        slug: 'apex-spinning-and-knitting-mills-limited',
        focus: 'Vertically Integrated Knitwear',
        description:
          'Vertically integrated knit garment manufacturer specializing in infant, children, and women’s apparel produced from vertically sourced in-house fabrics.',
        websiteUrl: 'https://www.apexknitting.com/',
        factoryInfo: 'Integrated spinning, knitting & garment complex',
        productionCapacity: 'Full-cycle yarn-to-garment production',
        certifications: ['OEKO-TEX', 'SMETA', 'BSCI'],
        capabilities: [
          'Spinning, knitting & finishing integration',
          'High-volume export compliance',
          'Strict quality assurance testing',
        ],
        isPublicListed: true,
      },
      {
        _id: 'sub-0-2',
        divisionId: 'offline-division-0',
        name: 'Apex Lingerie Limited',
        slug: 'apex-lingerie-limited',
        established: 'Est. 1999',
        focus: 'Intimate Apparel Vertical Setup',
        description:
          'Incorporated in 1999 as a fully vertical setup specializing in high-precision intimate apparel with dedicated social welfare programs and timely global delivery.',
        websiteUrl: 'https://www.apexlingerie.com/',
        certifications: ['BSCI', 'OEKO-TEX', 'Sedex'],
        capabilities: [
          'Precision intimate apparel stitching',
          'Dedicated vertical trim & elastic sourcing',
          'Long-term EU/US retail partnerships',
        ],
      },
      {
        _id: 'sub-0-3',
        divisionId: 'offline-division-0',
        name: 'Apex Textile Printing Mills Limited',
        slug: 'apex-textile-printing-mills-limited',
        focus: '14+ Years Supplying EU & North America',
        description:
          '100% export-oriented textile printing and garment enterprise supplying leading retail groups in the European Union and North America with consistent quality.',
        websiteUrl: 'https://www.apextextileprinting.com/',
        certifications: ['GOTS', 'OEKO-TEX', 'ZDHC'],
        capabilities: [
          'Rotary & sublimation textile printing',
          'ZDHC-compliant dyestuff & chemistry',
          'High-fastness specialty finishes',
        ],
      },
      {
        _id: 'sub-0-4',
        divisionId: 'offline-division-0',
        name: 'Apex Yarn Dyeing Limited',
        slug: 'apex-yarn-dyeing-limited',
        focus: 'Precision Yarn & Thread Dyeing',
        description:
          'Specialized yarn dyeing and sewing thread unit supporting group textile mills and external apparel exporters with color-consistent, energy-efficient dye houses.',
        websiteUrl: 'https://www.apexthreads.com/',
        certifications: ['OEKO-TEX', 'IFC PaCT'],
        capabilities: [
          'IFC PaCT energy-optimized dye baths',
          'Automated color-matching lab',
          'Industrial sewing threads & dyed yarns',
        ],
      },
    ],
  },
  {
    _id: 'offline-division-1',
    name: 'Food & Frozen Seafood Division',
    slug: 'food-frozen-seafood-division',
    indexLabel: '02.',
    shortTitle: 'Food Processing',
    tagline: 'Export-grade frozen seafood processing & ready-to-eat convenience foods',
    summary:
      'Asia-leading cold-chain seafood processing and modern convenience food manufacturing engineered for strict international food safety standards.',
    description:
      'Delivering traceable IQF and block frozen shrimp alongside convenient ready-to-eat culinary lines for USA, European, and Middle Eastern markets.',
    markets: 'USA · Europe · Middle East · Domestic Retail',
    coverImage: '/images/division-foods.jpg',
    isFeatured: true,
    order: 1,
    isPublished: true,
    companies: [
      {
        _id: 'sub-1-0',
        divisionId: 'offline-division-1',
        name: 'Apex Foods Limited (AFL)',
        slug: 'apex-foods-limited',
        established: 'Inc. 1979',
        focus: 'Bangladesh’s Largest Frozen Seafood Exporter',
        description:
          'Incorporated on 21 March 1979, AFL is a 100% export-oriented value-added shrimp processing company operating one of Asia’s most modern cold-chain seafood facilities.',
        websiteUrl: 'https://www.apexfoods.com/',
        factoryInfo: 'Modern IQF freezing & automated cold storage facility',
        productionCapacity: 'Export-scale value-added shrimp processing',
        certifications: ['HACCP', 'BRC', 'EU Approved'],
        capabilities: [
          'IQF & block frozen value-added shrimp',
          'Automated freezing & cold storage systems',
          'Traceable international export compliance',
        ],
        isPublicListed: true,
      },
      {
        _id: 'sub-1-1',
        divisionId: 'offline-division-1',
        name: 'Apex Convenience Foods Limited',
        slug: 'apex-convenience-foods-limited',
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
    _id: 'offline-division-2',
    name: 'Agro & Agriscience Division',
    slug: 'agro-agriscience-division',
    indexLabel: '03.',
    shortTitle: 'Agro & Bio',
    tagline: 'Sustainable crop inputs, organic soybean cultivation & bio-fertilizers',
    summary:
      'Research-driven agricultural enterprises advancing soil health, biological crop protection, and domestic soybean production across Bangladesh.',
    description:
      'Uniting microbiological R&D laboratories, farmer extension networks, and commercial soybean and cereal cultivation programs.',
    markets: 'National Agribusiness · Sustainable Farming Networks',
    coverImage: '/images/division-agro.jpg',
    isFeatured: false,
    order: 2,
    isPublished: true,
    companies: [
      {
        _id: 'sub-2-0',
        divisionId: 'offline-division-2',
        name: 'Apex Biofertilizers & Biopesticides Ltd.',
        slug: 'apex-biofertilizers-and-biopesticides-ltd',
        focus: 'Biological Agricultural Inputs & R&D',
        description:
          'State-of-the-art R&D, manufacturing, and testing infrastructure producing eco-friendly biofertilizers and biopesticides that replace harsh chemical inputs.',
        websiteUrl: 'https://www.apexbiofertilizer.com/',
        capabilities: [
          'Microbiological R&D & QA laboratory',
          'Residue-free crop protection formulas',
          'Technical agronomy support for growers',
        ],
      },
      {
        _id: 'sub-2-1',
        divisionId: 'offline-division-2',
        name: 'Apex Agriscience Limited',
        slug: 'apex-agriscience-limited',
        focus: 'Farmer Empowerment & Crop Solutions',
        description:
          'Agricultural enterprise dedicated to enriching the livelihoods of growers and consumers through high-yield seeds, agronomy advisory, and sustainable supply chains.',
        websiteUrl: 'https://apexagriscience.com/',
        capabilities: [
          'Field agronomy & farmer extension programs',
          'Quality agricultural input distribution',
          'National food-security initiatives',
        ],
      },
      {
        _id: 'sub-2-2',
        divisionId: 'offline-division-2',
        name: 'Apex Organic Soya Industries Limited',
        slug: 'apex-organic-soya-industries-limited',
        established: 'Since 2012',
        focus: 'Soybean & Cereal Crop Expansion',
        description:
          'Innovation-driven agricultural producer scaling soybean and cereal cultivation since 2012 with dedicated farming teams to build a domestic soybean industry.',
        websiteUrl: 'https://apexorganicsoya.com/',
        capabilities: [
          'Large-scale contract soybean farming',
          'Raw material supply for agro-processing',
          'Sustainable crop rotation practices',
        ],
      },
    ],
  },
  {
    _id: 'offline-division-3',
    name: 'Diversified Industries Division',
    slug: 'diversified-industries-division',
    indexLabel: '04.',
    shortTitle: 'Chemicals & Energy',
    tagline: 'Specialty textile & leather auxiliaries and commercial solar energy',
    summary:
      'Industrial B2B chemical formulation and grid/off-grid renewable solar & biogas infrastructure driving cleaner domestic manufacturing.',
    description:
      'Providing ZDHC-aligned textile/leather process chemicals and turnkey commercial renewable energy projects.',
    markets: 'Industrial Textiles · Leather Processing · Clean Energy',
    coverImage: '/images/division-chemicals.jpg',
    isFeatured: false,
    order: 3,
    isPublished: true,
    companies: [
      {
        _id: 'sub-3-0',
        divisionId: 'offline-division-3',
        name: 'Matex Bangladesh Limited (MBL)',
        slug: 'matex-bangladesh-limited',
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
        _id: 'sub-3-1',
        divisionId: 'offline-division-3',
        name: 'Apex Renewable Energy Limited',
        slug: 'apex-renewable-energy-limited',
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

export const OFFLINE_SUBSIDIARIES = OFFLINE_DIVISIONS.flatMap((d) =>
  d.companies.map((c) => ({
    ...c,
    divisionId: { _id: d._id, name: d.name, slug: d.slug, shortTitle: d.shortTitle },
  }))
);

export const OFFLINE_PRODUCTS = [
  {
    _id: 'prod-grs-knitwear',
    name: 'GRS Recycled & Organic Knitwear Program',
    slug: 'grs-recycled-organic-knitwear',
    divisionId: {
      _id: OFFLINE_DIVISIONS[0]._id,
      name: OFFLINE_DIVISIONS[0].name,
      slug: OFFLINE_DIVISIONS[0].slug,
      shortTitle: OFFLINE_DIVISIONS[0].shortTitle,
    },
    subsidiaryId: {
      _id: OFFLINE_DIVISIONS[0].companies[0]._id,
      name: OFFLINE_DIVISIONS[0].companies[0].name,
      slug: OFFLINE_DIVISIONS[0].companies[0].slug,
      websiteUrl: OFFLINE_DIVISIONS[0].companies[0].websiteUrl,
    },
    categoryId: {
      _id: OFFLINE_CATEGORIES[0]._id,
      name: OFFLINE_CATEGORIES[0].name,
      slug: OFFLINE_CATEGORIES[0].slug,
    },
    thumbnail: '/images/division-textiles.jpg',
    images: [{ url: '/images/division-textiles.jpg', alt: 'Circular knitting production' }],
    shortDescription:
      'OEM/ODM infant, children, and women’s knit garments produced with GOTS organic cotton and GRS recycled fibers.',
    description:
      'Manufactured inside our 900,000 sq. ft. vertical knit complex, this export apparel program integrates in-house circular knitting, ZDHC-compliant dyeing, rotary/sublimation printing, and precision garment assembly.',
    technicalSpecs: [
      { key: 'Fabric Weight Range', value: '140 GSM – 340 GSM' },
      { key: 'Fiber Options', value: 'Organic Cotton, Recycled Polyester, Bamboo, Ocean Plastic' },
      { key: 'Certifications', value: 'GOTS, GRS, OEKO-TEX Standard 100, BSCI' },
      { key: 'Target Markets', value: 'European Union, United Kingdom, North America' },
    ],
    tags: ['OEM', 'Knitwear', 'GOTS', 'GRS'],
    status: 'published',
    isFeatured: true,
    order: 0,
  },
  {
    _id: 'prod-knit-fabrics-threads',
    name: 'Vertically Integrated Knit Fabrics & Sewing Threads',
    slug: 'vertically-integrated-knit-fabrics-threads',
    divisionId: {
      _id: OFFLINE_DIVISIONS[0]._id,
      name: OFFLINE_DIVISIONS[0].name,
      slug: OFFLINE_DIVISIONS[0].slug,
      shortTitle: OFFLINE_DIVISIONS[0].shortTitle,
    },
    subsidiaryId: {
      _id: OFFLINE_DIVISIONS[0].companies[1]._id,
      name: OFFLINE_DIVISIONS[0].companies[1].name,
      slug: OFFLINE_DIVISIONS[0].companies[1].slug,
      websiteUrl: OFFLINE_DIVISIONS[0].companies[1].websiteUrl,
    },
    categoryId: {
      _id: OFFLINE_CATEGORIES[0]._id,
      name: OFFLINE_CATEGORIES[0].name,
      slug: OFFLINE_CATEGORIES[0].slug,
    },
    thumbnail: '/images/division-textiles.jpg',
    images: [{ url: '/images/division-textiles.jpg', alt: 'Knit fabric rolls' }],
    shortDescription:
      'Color-fast dyed yarns, jersey/interlock fabrics, and industrial sewing threads engineered under IFC PaCT standards.',
    description:
      'Produced with automated color-matching laboratories and energy-optimized dye baths to deliver repeatable shade consistency across bulk export orders.',
    technicalSpecs: [
      { key: 'Color Fastness', value: 'ISO 105 C06 Grade 4–5' },
      { key: 'Dyeing Standard', value: 'ZDHC Level 3 & IFC PaCT' },
      { key: 'Lead Time', value: '28–45 Days Bulk Dispatch' },
    ],
    tags: ['Yarn Dyeing', 'Fabrics', 'Threads'],
    status: 'published',
    isFeatured: false,
    order: 1,
  },
  {
    _id: 'prod-iqf-shrimp',
    name: 'Export IQF & Value-Added Black Tiger Shrimp',
    slug: 'export-iqf-value-added-shrimp',
    divisionId: {
      _id: OFFLINE_DIVISIONS[1]._id,
      name: OFFLINE_DIVISIONS[1].name,
      slug: OFFLINE_DIVISIONS[1].slug,
      shortTitle: OFFLINE_DIVISIONS[1].shortTitle,
    },
    subsidiaryId: {
      _id: OFFLINE_DIVISIONS[1].companies[0]._id,
      name: OFFLINE_DIVISIONS[1].companies[0].name,
      slug: OFFLINE_DIVISIONS[1].companies[0].slug,
      websiteUrl: OFFLINE_DIVISIONS[1].companies[0].websiteUrl,
    },
    categoryId: {
      _id: OFFLINE_CATEGORIES[1]._id,
      name: OFFLINE_CATEGORIES[1].name,
      slug: OFFLINE_CATEGORIES[1].slug,
    },
    thumbnail: '/images/division-foods.jpg',
    images: [{ url: '/images/division-foods.jpg', alt: 'Cold-chain shrimp packaging line' }],
    shortDescription:
      'Traceable Individually Quick Frozen (IQF) and block-frozen shrimp processed for global retail and foodservice.',
    description:
      'Processed by Apex Foods Limited (est. 1979) in one of Asia’s most modern seafood plants with continuous cold-chain telemetry, metal detection, and international traceability.',
    technicalSpecs: [
      { key: 'Freezing Method', value: 'IQF / Semi-IQF / Block Frozen (-18°C)' },
      { key: 'Presentations', value: 'HLSO, PD, PUD, Butterfly, Tail-On Cooked' },
      { key: 'Compliance', value: 'EU Export Approved, BRC, HACCP' },
    ],
    tags: ['Seafood', 'IQF Shrimp', 'Export'],
    status: 'published',
    isFeatured: true,
    order: 2,
  },
  {
    _id: 'prod-biofertilizers',
    name: 'Microbial Biofertilizers & Eco Biopesticides',
    slug: 'microbial-biofertilizers-biopesticides',
    divisionId: {
      _id: OFFLINE_DIVISIONS[2]._id,
      name: OFFLINE_DIVISIONS[2].name,
      slug: OFFLINE_DIVISIONS[2].slug,
      shortTitle: OFFLINE_DIVISIONS[2].shortTitle,
    },
    subsidiaryId: {
      _id: OFFLINE_DIVISIONS[2].companies[0]._id,
      name: OFFLINE_DIVISIONS[2].companies[0].name,
      slug: OFFLINE_DIVISIONS[2].companies[0].slug,
      websiteUrl: OFFLINE_DIVISIONS[2].companies[0].websiteUrl,
    },
    categoryId: {
      _id: OFFLINE_CATEGORIES[2]._id,
      name: OFFLINE_CATEGORIES[2].name,
      slug: OFFLINE_CATEGORIES[2].slug,
    },
    thumbnail: '/images/division-agro.jpg',
    images: [{ url: '/images/division-agro.jpg', alt: 'Sustainable crop research fields' }],
    shortDescription:
      'Residue-free biological soil enhancers and crop-protection formulations backed by microbiological R&D.',
    description:
      'Engineered by Apex Biofertilizers & Biopesticides Ltd. to enrich soil organic matter, improve nitrogen fixation in soybean and rice cultivation, and lower chemical runoff.',
    technicalSpecs: [
      { key: 'Active Formulation', value: 'Rhizobium, Trichoderma & Beneficial Microbes' },
      { key: 'Crop Suitability', value: 'Soybean, Rice, Vegetables, Fruit Orchards' },
      { key: 'Quality Control', value: 'In-house CFU viability testing lab' },
    ],
    tags: ['Biofertilizer', 'Organic', 'Agriscience'],
    status: 'published',
    isFeatured: true,
    order: 3,
  },
  {
    _id: 'prod-matex-auxiliaries',
    name: 'Matex ZDHC Textile & Leather Auxiliaries',
    slug: 'matex-zdhc-textile-leather-auxiliaries',
    divisionId: {
      _id: OFFLINE_DIVISIONS[3]._id,
      name: OFFLINE_DIVISIONS[3].name,
      slug: OFFLINE_DIVISIONS[3].slug,
      shortTitle: OFFLINE_DIVISIONS[3].shortTitle,
    },
    subsidiaryId: {
      _id: OFFLINE_DIVISIONS[3].companies[0]._id,
      name: OFFLINE_DIVISIONS[3].companies[0].name,
      slug: OFFLINE_DIVISIONS[3].companies[0].slug,
      websiteUrl: OFFLINE_DIVISIONS[3].companies[0].websiteUrl,
    },
    categoryId: {
      _id: OFFLINE_CATEGORIES[3]._id,
      name: OFFLINE_CATEGORIES[3].name,
      slug: OFFLINE_CATEGORIES[3].slug,
    },
    thumbnail: '/images/division-chemicals.jpg',
    images: [{ url: '/images/division-chemicals.jpg', alt: 'Chemical R&D laboratory' }],
    shortDescription:
      'Pretreatment, dyeing, finishing, and leather-processing specialty chemicals formulated for export mills.',
    description:
      'Manufactured since 1994 by Matex Bangladesh Limited with on-site application engineering and compliance with ZDHC Restricted Substances Lists.',
    technicalSpecs: [
      { key: 'Application Scope', value: 'Scouring, Leveling, Softening & Leather Tanning' },
      { key: 'Compliance', value: 'ZDHC MRSL Aligned' },
      { key: 'Packaging', value: '50 kg / 120 kg / 200 kg Industrial Drums' },
    ],
    tags: ['Chemicals', 'ZDHC', 'Auxiliaries'],
    status: 'published',
    isFeatured: false,
    order: 4,
  },
];

const OFFLINE_SERVICES = [
  {
    _id: 'srv-apparel-oem',
    divisionId: {
      _id: OFFLINE_DIVISIONS[0]._id,
      name: OFFLINE_DIVISIONS[0].name,
      slug: OFFLINE_DIVISIONS[0].slug,
    },
    title: 'Full-Package Apparel OEM & ODM Manufacturing',
    slug: 'full-package-apparel-oem-odm',
    summary: 'End-to-end garment design, fabric knitting, dyeing, printing, and global export dispatch.',
    description:
      'Collaborative technical-pack development, lab-dip color matching, and large-scale knitwear assembly for EU and North American retailers.',
    deliverables: ['Tech-pack & sample prototyping', 'In-house fabric engineering', 'AQL quality inspection'],
    order: 0,
    isPublished: true,
  },
  {
    _id: 'srv-cold-chain',
    divisionId: {
      _id: OFFLINE_DIVISIONS[1]._id,
      name: OFFLINE_DIVISIONS[1].name,
      slug: OFFLINE_DIVISIONS[1].slug,
    },
    title: 'Export Cold-Chain Seafood Processing',
    slug: 'export-cold-chain-seafood-processing',
    summary: 'Custom private-label frozen shrimp processing, grading, and international container logistics.',
    description:
      'Farm-to-port traceability with automated IQF freezing and strict international food safety documentation.',
    deliverables: ['Custom retail & foodservice glazing', 'Microbiological QA testing', 'Export customs clearance'],
    order: 1,
    isPublished: true,
  },
  {
    _id: 'srv-solar-epc',
    divisionId: {
      _id: OFFLINE_DIVISIONS[3]._id,
      name: OFFLINE_DIVISIONS[3].name,
      slug: OFFLINE_DIVISIONS[3].slug,
    },
    title: 'Commercial Solar & Biogas EPC Turnkey',
    slug: 'commercial-solar-biogas-epc',
    summary: 'Grid-connected rooftop solar and industrial biogas systems for factories and NGOs.',
    description:
      'Engineering assessment, inverter integration, and long-term maintenance for commercial decarbonization.',
    deliverables: ['Site yield audit', 'Grid-tie engineering', 'Performance monitoring'],
    order: 2,
    isPublished: true,
  },
];

const OFFLINE_STATS = [
  { value: '22,000+', label: 'Workforce Members', context: 'Across manufacturing plants & corporate offices' },
  { value: '15+', label: 'Business Concerns', context: 'Coordinated under central group governance' },
  { value: '6', label: 'Export-Oriented Units', context: 'Serving North America, EU & global markets' },
  { value: '2', label: 'Public Listed Entities', context: 'Listed on Bangladesh capital markets' },
];

const OFFLINE_ABOUT = {
  heroTitle: 'Apex Holdings Limited',
  heroSubtitle: 'Central Management for Export-Oriented Industrial Enterprises',
  heroImage: '/images/hero-tower.jpg',
  introduction:
    'Apex Holdings Limited (AHL) is a holding company for the management of a wide range of manufacturing and export-oriented enterprises, ranging from Frozen & Convenience Foods, Textiles & Apparels, Chemicals & Agro businesses.',
  history:
    'The company was formed and registered in Bangladesh in 1998. The sponsors of AHL had set up its first export-oriented manufacturing enterprise in 1980 and have ever since grown into a sizable group of companies.',
  overview:
    'As the number of companies under management increased, AHL was established to facilitate strategic coordination, financial governance, compliance oversight, and global buyer partnerships across every individual enterprise.',
  mission:
    'To operate globally competitive, vertically integrated manufacturing enterprises that deliver consistent quality, timely delivery, and ethical value across food, apparel, agro, and industrial sectors.',
  vision:
    'To set the regional benchmark for sustainable industrial exports, circular resource management, and dignified workplace equity across Bangladesh.',
  coreValues: [
    {
      title: 'Operational Integrity',
      description: 'Transparent governance across 15+ business concerns and two publicly listed entities.',
    },
    {
      title: 'Environmental Stewardship',
      description: 'ZDHC chemical compliance, biological wastewater treatment, and GRS fiber recycling.',
    },
    {
      title: 'Workforce Dignity',
      description: 'Fair Wage Method developed alongside the ILO, medical care, and certified childcare.',
    },
  ],
  statistics: OFFLINE_STATS,
  timeline: [
    {
      year: '1979–1980',
      title: 'First Export Enterprise & Apex Foods Incorporation',
      description:
        'Apex Foods Limited incorporated (1979) and founding sponsors launched the group’s first export-oriented manufacturing unit.',
    },
    {
      year: '1994',
      title: 'Specialty Chemicals Expansion',
      description: 'Matex Bangladesh Limited commenced production of textile and leather auxiliaries.',
    },
    {
      year: '1998–1999',
      title: 'Formation of Apex Holdings Limited & Vertical Lingerie Setup',
      description: 'AHL registered in Bangladesh to unify group governance alongside Apex Lingerie Limited.',
    },
    {
      year: '2012–Present',
      title: 'Agro Innovation, 900,000 sq. ft. Knit Complex & Clean Energy',
      description:
        'Launched Apex Organic Soya, Apex Fashion Wear’s modern 900,000 sq. ft. complex, and Apex Renewable Energy.',
    },
  ],
  achievements: [
    {
      title: 'Largest Frozen Seafood Processor & Exporter in Bangladesh',
      year: 'Ongoing',
      description: 'Apex Foods Limited operates one of Asia’s most modern cold-chain seafood plants.',
    },
    {
      title: 'ILO Fair Wage Method Co-Development',
      year: 'Ongoing',
      description: 'Jointly developed structured wage-equity methodology with the International Labor Organization.',
    },
  ],
  corporateImages: [
    {
      title: 'Corporate Headquarters',
      url: '/images/hero-tower.jpg',
      caption: 'Shanta Skymark, 18 Gulshan Avenue, Dhaka',
    },
    {
      title: 'Knit Textile Complex',
      url: '/images/division-textiles.jpg',
      caption: 'Automated circular knitting operations',
    },
  ],
};

const OFFLINE_PILLARS = [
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

const OFFLINE_CERTIFICATIONS = [
  { _id: 'cert-gots', name: 'GOTS', scope: 'Organic Textile Standard', url: 'https://www.global-standard.org/' },
  { _id: 'cert-bsci', name: 'BSCI', scope: 'Social Compliance', url: 'https://www.siscertifications.com/bsci-certification' },
  { _id: 'cert-fsc', name: 'FSC', scope: 'Forest Stewardship', url: 'https://fsc.org/en' },
  { _id: 'cert-smeta', name: 'SMETA', scope: 'Sedex Ethical Trade Audit', url: 'https://www.sedex.com/our-services/smeta-audit/' },
  { _id: 'cert-oekotex', name: 'OEKO-TEX', scope: 'Standard 100 Safety', url: 'https://www.oeko-tex.com/en/' },
  { _id: 'cert-control-union', name: 'Control Union', scope: 'Supply Chain Certification', url: 'https://certifications.controlunion.com/' },
  { _id: 'cert-idfl', name: 'IDFL', scope: 'Textile & Down Testing', url: 'https://idfl.com/' },
  { _id: 'cert-sedex', name: 'Sedex', scope: 'Responsible Sourcing', url: 'https://www.sedex.com/' },
];

const OFFLINE_SUSTAINABILITY = {
  overview:
    'Apex is a pioneer in sustainable manufacturing. Its sustainability efforts are driven by digitization, ecological cognizance, productivity, innovation, and adaptability.',
  greenManufacturing:
    'Our three-pronged mechanism addresses environmental friendliness, recyclable fiber innovation, and mainstreaming CSR into daily factory operations.',
  initiatives: OFFLINE_PILLARS,
  images: [
    { url: '/images/division-chemicals.jpg', caption: 'Biological ETP & Solar Operations' },
    { url: '/images/division-textiles.jpg', caption: 'Energy-efficient Servo Knitting Floor' },
  ],
  reports: [],
};

const OFFLINE_CSR = {
  introduction:
    'We have mainstreamed corporate social responsibility into our daily operations and choose to holistically develop our employees and surrounding communities.',
  activities: [
    {
      title: 'ILO Fair Wage Method',
      category: 'Compensation Equity',
      impactMetric: '22,000+ Covered Staff',
      description:
        'Jointly developed with the International Labor Organization (ILO) to address wage disparity across the global garment manufacturing sector.',
    },
    {
      title: 'Certified On-Premises Daycare & Medical Support',
      category: 'Workforce Care',
      impactMetric: 'On-Site Childcare & Clinic',
      description:
        'Free safe drinking water, on-premises medical facilities, transport services for staff and families, and certified childcare caregivers for working mothers.',
    },
    {
      title: 'Annual Reforestation & Wellbeing Workshops',
      category: 'Community & Health',
      impactMetric: '1,000+ Trees / Year',
      description:
        'Planting over 1,000 trees annually alongside regular training sessions on financial literacy and family nutrition.',
    },
  ],
  socialInitiatives: [
    {
      title: 'International Labor Organization Wage Collaboration',
      partner: 'ILO',
      description: 'Structured wage architecture ensuring transparent progression and living-wage alignment.',
    },
  ],
  gallery: [{ url: '/images/division-agro.jpg', caption: 'Community agronomy & tree planting' }],
  reports: [],
};

const OFFLINE_TEAM = [
  {
    _id: 'team-board',
    name: 'Corporate Board & Executive Committee',
    designation: 'Group Management Leadership',
    department: 'Board of Directors',
    biography:
      'Guiding strategic coordination, compliance, and export expansion across 15+ group enterprises since 1980.',
    order: 0,
    isPublished: true,
  },
  {
    _id: 'team-textiles',
    name: 'Textile & Apparel Operations Directorate',
    designation: 'Manufacturing & Buyer Compliance',
    department: 'Textiles & Apparel',
    biography:
      'Overseeing vertical spinning, knitting, dyeing, printing, and EU/North American buyer partnerships.',
    order: 1,
    isPublished: true,
  },
  {
    _id: 'team-food-agro',
    name: 'Food & Agro Sciences Directorate',
    designation: 'Cold-Chain & Biological R&D',
    department: 'Foods & Agro',
    biography:
      'Leading export seafood quality systems, convenience food innovation, and sustainable agricultural inputs.',
    order: 2,
    isPublished: true,
  },
];

const OFFLINE_TESTIMONIALS = [
  {
    _id: 'test-eu-apparel',
    authorName: 'European Apparel Sourcing Partner',
    role: 'Head of Knitwear Procurement',
    company: 'EU Retail Group',
    divisionName: 'Textile & Apparel Division',
    quote:
      'Apex Textile Printing and Apex Fashion Wear consistently meet strict GOTS and OEKO-TEX requirements with reliable on-time seasonal dispatch.',
    rating: 5,
    order: 0,
    isPublished: true,
  },
  {
    _id: 'test-seafood',
    authorName: 'International Seafood Buyer',
    role: 'Director of Cold-Chain Imports',
    company: 'North Atlantic Foods',
    divisionName: 'Food & Frozen Seafood Division',
    quote:
      'Apex Foods Limited provides transparent lot traceability and consistent IQF grading across every export shipment.',
    rating: 5,
    order: 1,
    isPublished: true,
  },
];

const OFFLINE_VIDEOS = [
  {
    _id: 'atpml-intro',
    youtubeId: 'fT5NoRSHkRI',
    title: 'Introduction to the Apex Textile Complex',
    category: 'Manufacturing Operations',
    mediaType: 'video',
    url: 'https://www.youtube.com/watch?v=fT5NoRSHkRI',
    duration: '04:18',
    description:
      'A guided walkthrough of vertically integrated knitting, dyeing, printing, and apparel assembly across our export textile complex.',
  },
  {
    _id: 'corporate-doc',
    youtubeId: 'DU-WkkxjeIE',
    title: 'Apex Holdings Limited — Corporate Documentary',
    category: 'Group Profile',
    mediaType: 'video',
    url: 'https://www.youtube.com/watch?v=DU-WkkxjeIE',
    duration: '06:42',
    description:
      'Tracing four decades of export growth from 1980 to our current multi-sector portfolio spanning foods, textiles, agro, and clean energy.',
  },
  {
    _id: 'workplace-safety',
    youtubeId: 'ZsHSrAHeMY4',
    title: 'Workplace Health & Safety Protocols',
    category: 'Workforce Welfare',
    mediaType: 'video',
    url: 'https://www.youtube.com/watch?v=ZsHSrAHeMY4',
    duration: '03:15',
    description:
      'Overview of WHO-aligned occupational health practices, medical facilities, and factory floor safety standards across group plants.',
  },
];

const OFFLINE_CAREERS = [
  {
    _id: 'job-merchandising',
    title: 'Senior Merchandising Manager — Knit Apparel',
    slug: 'senior-merchandising-manager-knit-apparel',
    department: 'Garments / Textile',
    employmentType: 'Full-Time',
    location: 'Gulshan Head Office, Dhaka',
    description:
      'Lead European and North American buyer account management, costing, sampling timelines, and bulk production coordination with our 900,000 sq. ft. knit complex.',
    requirements: [
      '7+ years in export knitwear merchandising',
      'Strong command of vertical fabric costing and buyer compliance audits',
    ],
    status: 'open',
    isPublished: true,
  },
  {
    _id: 'job-etp-engineer',
    title: 'Environmental & ETP Process Engineer',
    slug: 'environmental-etp-process-engineer',
    department: 'Engineer / Architect',
    employmentType: 'Full-Time',
    location: 'Gazipur Textile Complex',
    description:
      'Manage biological Effluent Treatment Plant operations, ZDHC wastewater testing, and IFC PaCT energy-efficiency reporting.',
    requirements: [
      'B.Sc. in Chemical or Environmental Engineering',
      'Experience with biological ETPs and ZDHC guidelines',
    ],
    status: 'open',
    isPublished: true,
  },
  {
    _id: 'job-haccp-qa',
    title: 'Quality Assurance & HACCP Specialist',
    slug: 'quality-assurance-haccp-specialist',
    department: 'Production / Operation',
    employmentType: 'Full-Time',
    location: 'Chattogram Processing Plant',
    description:
      'Oversee cold-chain frozen seafood traceability, microbiological lab protocols, and EU/BRC export audit readiness.',
    requirements: [
      'Degree in Fisheries, Food Technology, or Microbiology',
      'Certified HACCP / BRC internal auditor experience',
    ],
    status: 'open',
    isPublished: true,
  },
];

const OFFLINE_SETTINGS = {
  siteName: 'Apex Holdings Limited',
  tagline: 'Diversified Management & Export Manufacturing Group · Dhaka, Bangladesh',
  logoUrl: '/images/apex-logo.png',
  faviconUrl: '/images/apex-logo.png',
  contactTitle: 'Connect With Our Group Management & Export Teams',
  contactDescription:
    'Reach out directly for export manufacturing partnerships, buyer compliance audits, industrial chemical supply, or career opportunities across our 15+ concerns.',
  officeAddress: '18 Gulshan Avenue, Shanta Skymark, Gulshan, Dhaka-1212, Bangladesh',
  phones: ['+880 9606669988', '+88-02-9861685', '+88-02-8810850'],
  emails: ['info@apexholdings.com'],
  mapEmbedUrl:
    'https://www.google.com/maps?q=Shanta+Skymark,+18+Gulshan+Avenue,+Dhaka+1212,+Bangladesh&output=embed',
  workingHours: 'Sat – Thu, 08:00 AM – 04:30 PM',
  socialLinks: {
    linkedin: 'https://www.linkedin.com/company/apex-holdings-limited-bangladesh/',
    facebook: 'https://www.facebook.com/apexholdingsltd',
    instagram: 'https://www.instagram.com/apexholdingsltd/',
  },
  navbarLinks: [
    { id: 'home', label: 'Home', href: '/', order: 0, isEnabled: true },
    { id: 'about', label: 'About Us', href: '/about', order: 1, isEnabled: true },
    { id: 'divisions', label: 'Our Businesses', href: '/divisions', order: 2, isEnabled: true },
    { id: 'products', label: 'Products', href: '/products', order: 3, isEnabled: true },
    { id: 'sustainability', label: 'Sustainability', href: '/sustainability', order: 4, isEnabled: true },
    { id: 'csr', label: 'CSR', href: '/csr', order: 5, isEnabled: true },
    { id: 'careers', label: 'Career', href: '/careers', order: 6, isEnabled: true },
    { id: 'contact', label: 'Contact', href: '/contact', order: 7, isEnabled: true },
  ],
  footerDescription:
    'Corporate management and governance group for export-oriented enterprises across Textiles & Apparel, Frozen & Convenience Foods, Agro Sciences, Specialty Chemicals, and Renewable Energy.',
  footerCopyright: 'Apex Holdings Limited. All Rights Reserved.',
  footerLinks: [
    { label: 'About Us', href: '/about' },
    { label: 'Our Businesses', href: '/divisions' },
    { label: 'Products', href: '/products' },
    { label: 'Sustainability', href: '/sustainability' },
    { label: 'CSR', href: '/csr' },
    { label: 'Careers', href: '/careers' },
    { label: 'Contact', href: '/contact' },
  ],
};

// In-memory store for public inquiries and job applications submitted while DB is offline
const offlineInquiries: Array<Record<string, unknown>> = [];
const offlineApplications: Array<Record<string, unknown>> = [];

export function handleOfflineInquiry(req: Request, res: Response): void {
  const parsed = contactInquiryPublicSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: parsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      })),
    });
    return;
  }
  const entry = {
    id: `offline-inq-${Date.now()}`,
    ...parsed.data,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  offlineInquiries.push(entry);
  res.status(201).json({
    success: true,
    message: 'Your inquiry has been submitted and recorded.',
    data: {
      id: entry.id,
      status: entry.status,
      createdAt: entry.createdAt,
    },
  });
}

export function handleOfflineJobApplication(req: Request, res: Response): void {
  const candidateName = String(req.body?.candidateName || '').trim();
  const candidateEmail = String(req.body?.candidateEmail || '').trim().toLowerCase();
  const category = String(req.body?.category || '').trim();
  if (candidateName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateEmail) || !category) {
    res.status(400).json({
      success: false,
      message: 'Candidate name, valid email, and job category are required.',
    });
    return;
  }
  const entry = {
    id: `offline-app-${Date.now()}`,
    candidateName,
    candidateEmail,
    category,
    createdAt: new Date().toISOString(),
  };
  offlineApplications.push(entry);
  res.status(201).json({
    success: true,
    message: 'Candidate application received.',
    data: { id: entry.id, createdAt: entry.createdAt },
  });
}

export function handleOfflineFallback(req: Request, res: Response): boolean {
  const path = req.path.replace(/\/+$/, '') || '/';
  const method = req.method.toUpperCase();

  if (method === 'GET') {
    if (path === '/hero') {
      res.json({ success: true, data: OFFLINE_HERO_SLIDES });
      return true;
    }

    if (path === '/about') {
      res.json({ success: true, data: OFFLINE_ABOUT });
      return true;
    }

    if (path === '/divisions') {
      res.json({ success: true, data: OFFLINE_DIVISIONS });
      return true;
    }

    if (path.startsWith('/divisions/') && path !== '/divisions/admin') {
      const slug = decodeURIComponent(path.slice('/divisions/'.length));
      const div = OFFLINE_DIVISIONS.find((d) => d.slug === slug);
      if (!div) {
        res.status(404).json({ success: false, message: 'Business division not found.' });
        return true;
      }
      const products = OFFLINE_PRODUCTS.filter((p) => p.divisionId._id === div._id);
      const services = OFFLINE_SERVICES.filter((s) => s.divisionId._id === div._id);
      res.json({
        success: true,
        data: { ...div, products, services },
      });
      return true;
    }

    if (path === '/subsidiaries') {
      const divId = typeof req.query.divisionId === 'string' ? req.query.divisionId : '';
      const items = divId
        ? OFFLINE_SUBSIDIARIES.filter((s) => s.divisionId._id === divId)
        : OFFLINE_SUBSIDIARIES;
      res.json({ success: true, data: items });
      return true;
    }

    if (path === '/products/categories') {
      res.json({ success: true, data: OFFLINE_CATEGORIES });
      return true;
    }

    if (path === '/products') {
      const page = Math.max(1, Number(req.query.page || 1));
      const limit = Math.min(50, Math.max(1, Number(req.query.limit || 12)));
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const divisionId = typeof req.query.divisionId === 'string' ? req.query.divisionId : '';
      const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId : '';
      const featured = req.query.featured === 'true';
      const sortKey = typeof req.query.sort === 'string' ? req.query.sort : 'order';

      let filtered = [...OFFLINE_PRODUCTS];
      if (divisionId) filtered = filtered.filter((p) => p.divisionId._id === divisionId);
      if (categoryId) filtered = filtered.filter((p) => p.categoryId._id === categoryId);
      if (featured) filtered = filtered.filter((p) => p.isFeatured);
      if (search) {
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(search) ||
            p.shortDescription.toLowerCase().includes(search) ||
            p.tags.some((t) => t.toLowerCase().includes(search))
        );
      }

      if (sortKey === 'name') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      } else {
        filtered.sort((a, b) => a.order - b.order);
      }

      const total = filtered.length;
      const paginated = filtered.slice((page - 1) * limit, page * limit);
      res.json({
        success: true,
        data: paginated,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      });
      return true;
    }

    if (
      path.startsWith('/products/') &&
      path !== '/products/admin' &&
      !path.startsWith('/products/categories')
    ) {
      const slug = decodeURIComponent(path.slice('/products/'.length));
      const product = OFFLINE_PRODUCTS.find((p) => p.slug === slug);
      if (!product) {
        res.status(404).json({ success: false, message: 'Product not found.' });
        return true;
      }
      res.json({ success: true, data: product });
      return true;
    }

    if (path === '/services') {
      res.json({ success: true, data: OFFLINE_SERVICES });
      return true;
    }

    if (path === '/sustainability') {
      res.json({
        success: true,
        data: {
          sustainability: OFFLINE_SUSTAINABILITY,
          certifications: OFFLINE_CERTIFICATIONS,
        },
      });
      return true;
    }

    if (path === '/certifications') {
      res.json({ success: true, data: OFFLINE_CERTIFICATIONS });
      return true;
    }

    if (path === '/csr') {
      res.json({ success: true, data: OFFLINE_CSR });
      return true;
    }

    if (path === '/team') {
      res.json({ success: true, data: OFFLINE_TEAM });
      return true;
    }

    if (path === '/testimonials') {
      res.json({ success: true, data: OFFLINE_TESTIMONIALS });
      return true;
    }

    if (path === '/gallery') {
      const mediaType = typeof req.query.mediaType === 'string' ? req.query.mediaType : '';
      const items = mediaType
        ? OFFLINE_VIDEOS.filter((v) => v.mediaType === mediaType)
        : OFFLINE_VIDEOS;
      res.json({ success: true, data: items });
      return true;
    }

    if (path === '/career') {
      const dept = typeof req.query.department === 'string' ? req.query.department : '';
      const jobs = dept ? OFFLINE_CAREERS.filter((j) => j.department === dept) : OFFLINE_CAREERS;
      res.json({ success: true, data: jobs });
      return true;
    }

    if (path === '/contact') {
      res.json({
        success: true,
        data: {
          contactTitle: OFFLINE_SETTINGS.contactTitle,
          contactDescription: OFFLINE_SETTINGS.contactDescription,
          officeAddress: OFFLINE_SETTINGS.officeAddress,
          phones: OFFLINE_SETTINGS.phones,
          emails: OFFLINE_SETTINGS.emails,
          mapEmbedUrl: OFFLINE_SETTINGS.mapEmbedUrl,
          workingHours: OFFLINE_SETTINGS.workingHours,
          socialLinks: OFFLINE_SETTINGS.socialLinks,
        },
      });
      return true;
    }

    if (path === '/settings') {
      res.json({ success: true, data: OFFLINE_SETTINGS });
      return true;
    }

    if (path === '/tracking') {
      res.json({
        success: true,
        data: {
          gtmEnabled: false,
          gtmContainerId: '',
          ga4Enabled: false,
          ga4MeasurementId: '',
          preferGtmOverDirectGa4: true,
          ga4TrackPageViews: true,
          ga4TrackEvents: true,
          metaPixelEnabled: false,
          metaPixelId: '',
          metaStandardEvents: { pageView: true, lead: true, contact: true },
          metaCustomEvents: [],
          requireCookieConsent: true,
        },
      });
      return true;
    }

    if (path === '/seo') {
      if (typeof req.query.pageKey === 'string' && req.query.pageKey) {
        res.json({ success: true, data: null });
        return true;
      }
      res.json({ success: true, data: [] });
      return true;
    }
  }

  return false;
}
