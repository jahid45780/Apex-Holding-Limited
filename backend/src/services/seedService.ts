import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import {
  About,
  Admin,
  BusinessDivision,
  Career,
  Certification,
  CSR,
  Gallery,
  HeroSlide,
  Product,
  ProductCategory,
  SEOSettings,
  Service,
  Subsidiary,
  Sustainability,
  TeamMember,
  Testimonial,
  TrackingSettings,
  WebsiteSettings,
} from '../models';

let seedCompleted = false;

export async function seedInitialAdminFromEnv(): Promise<'created' | 'exists' | 'skipped'> {
  if (!env.adminEmail || !env.adminPassword) {
    return 'skipped';
  }
  if (env.adminPassword.length < 8) {
    console.warn('[Seed] ADMIN_PASSWORD must be at least 8 characters. Skipping automatic admin seed.');
    return 'skipped';
  }

  const normalizedEmail = env.adminEmail.toLowerCase();
  const [existingByEmail, superAdminCount] = await Promise.all([
    Admin.findOne({ email: normalizedEmail }),
    Admin.countDocuments({ role: 'super_admin' }),
  ]);

  if (existingByEmail || superAdminCount > 0) {
    return 'exists';
  }

  const passwordHash = await bcrypt.hash(env.adminPassword, 12);
  await Admin.create({
    name: env.adminName || 'Apex Super Admin',
    email: normalizedEmail,
    passwordHash,
    role: 'super_admin',
    status: 'active',
    designation: 'Chief Systems Administrator',
  });
  console.log(`[Seed] Initial Super Admin provisioned for ${normalizedEmail}.`);
  return 'created';
}

export async function seedInitialDatabaseIfEmpty(): Promise<void> {
  await seedInitialAdminFromEnv();

  if (seedCompleted) return;
  seedCompleted = true;

  // 2. Hero Slides
  if ((await HeroSlide.countDocuments()) === 0) {
    await HeroSlide.insertMany([
      {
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
        title: 'A Standard in the Food Business',
        subtitle:
          '100% export-oriented frozen seafood processing and ready-to-eat food manufacturing',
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
    ]);
  }

  // 3. About Page
  if ((await About.countDocuments()) === 0) {
    await About.create({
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
          order: 0,
          isPublished: true,
        },
        {
          title: 'Environmental Stewardship',
          description: 'ZDHC chemical compliance, biological wastewater treatment, and GRS fiber recycling.',
          order: 1,
          isPublished: true,
        },
        {
          title: 'Workforce Dignity',
          description: 'Fair Wage Method developed alongside the ILO, medical care, and certified childcare.',
          order: 2,
          isPublished: true,
        },
      ],
      statistics: [
        {
          value: '22,000+',
          label: 'Workforce Members',
          context: 'Across manufacturing plants & corporate offices',
          order: 0,
          isPublished: true,
        },
        {
          value: '15+',
          label: 'Business Concerns',
          context: 'Coordinated under central group governance',
          order: 1,
          isPublished: true,
        },
        {
          value: '6',
          label: 'Export-Oriented Units',
          context: 'Serving North America, EU & global markets',
          order: 2,
          isPublished: true,
        },
        {
          value: '2',
          label: 'Public Listed Entities',
          context: 'Listed on Bangladesh capital markets',
          order: 3,
          isPublished: true,
        },
      ],
      timeline: [
        {
          year: '1979–1980',
          title: 'First Export Enterprise & Apex Foods Incorporation',
          description: 'Apex Foods Limited incorporated (1979) and founding sponsors launched the group’s first export-oriented manufacturing unit.',
          order: 0,
          isPublished: true,
        },
        {
          year: '1994',
          title: 'Specialty Chemicals Expansion',
          description: 'Matex Bangladesh Limited commenced production of textile and leather auxiliaries.',
          order: 1,
          isPublished: true,
        },
        {
          year: '1998–1999',
          title: 'Formation of Apex Holdings Limited & Vertical Lingerie Setup',
          description: 'AHL registered in Bangladesh to unify group governance alongside Apex Lingerie Limited.',
          order: 2,
          isPublished: true,
        },
        {
          year: '2012–Present',
          title: 'Agro Innovation, 900,000 sq. ft. Knit Complex & Clean Energy',
          description: 'Launched Apex Organic Soya, Apex Fashion Wear’s modern 900,000 sq. ft. complex, and Apex Renewable Energy.',
          order: 3,
          isPublished: true,
        },
      ],
      achievements: [
        {
          title: 'Largest Frozen Seafood Processor & Exporter in Bangladesh',
          year: 'Ongoing',
          description: 'Apex Foods Limited operates one of Asia’s most modern cold-chain seafood plants.',
          order: 0,
          isPublished: true,
        },
        {
          title: 'ILO Fair Wage Method Co-Development',
          year: 'Ongoing',
          description: 'Jointly developed structured wage-equity methodology with the International Labor Organization.',
          order: 1,
          isPublished: true,
        },
      ],
      corporateImages: [
        {
          title: 'Corporate Headquarters',
          url: '/images/hero-tower.jpg',
          caption: 'Shanta Skymark, 18 Gulshan Avenue, Dhaka',
          order: 0,
          isPublished: true,
        },
        {
          title: 'Knit Textile Complex',
          url: '/images/division-textiles.jpg',
          caption: 'Automated circular knitting operations',
          order: 1,
          isPublished: true,
        },
      ],
      isPublished: true,
    });
  }

  // 4. Business Divisions + Subsidiaries + Categories + Products + Services
  if ((await BusinessDivision.countDocuments()) === 0) {
    const textileDiv = await BusinessDivision.create({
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
    });

    const foodDiv = await BusinessDivision.create({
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
    });

    const agroDiv = await BusinessDivision.create({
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
    });

    const divDiv = await BusinessDivision.create({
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
    });

    // Subsidiaries
    const afwl = await Subsidiary.create({
      divisionId: textileDiv._id,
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
      order: 0,
      isPublished: true,
    });

    const askml = await Subsidiary.create({
      divisionId: textileDiv._id,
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
      order: 1,
      isPublished: true,
    });

    await Subsidiary.create([
      {
        divisionId: textileDiv._id,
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
        order: 2,
        isPublished: true,
      },
      {
        divisionId: textileDiv._id,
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
        order: 3,
        isPublished: true,
      },
      {
        divisionId: textileDiv._id,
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
        order: 4,
        isPublished: true,
      },
    ]);

    const afl = await Subsidiary.create({
      divisionId: foodDiv._id,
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
      order: 0,
      isPublished: true,
    });

    await Subsidiary.create({
      divisionId: foodDiv._id,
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
      order: 1,
      isPublished: true,
    });

    const abbl = await Subsidiary.create({
      divisionId: agroDiv._id,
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
      order: 0,
      isPublished: true,
    });

    await Subsidiary.create([
      {
        divisionId: agroDiv._id,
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
        order: 1,
        isPublished: true,
      },
      {
        divisionId: agroDiv._id,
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
        order: 2,
        isPublished: true,
      },
    ]);

    const mbl = await Subsidiary.create({
      divisionId: divDiv._id,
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
      order: 0,
      isPublished: true,
    });

    await Subsidiary.create({
      divisionId: divDiv._id,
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
      order: 1,
      isPublished: true,
    });

    // Product Categories
    const catApparel = await ProductCategory.create({
      name: 'Knit Apparel & Textiles',
      slug: 'knit-apparel-textiles',
      description: 'Export-grade knitwear, intimate apparel, dyed yarns, and printed fabrics.',
      order: 0,
    });
    const catSeafood = await ProductCategory.create({
      name: 'Frozen Seafood & Convenience Foods',
      slug: 'frozen-seafood-convenience',
      description: 'Value-added IQF shrimp and ready-to-eat culinary exports.',
      order: 1,
    });
    const catAgro = await ProductCategory.create({
      name: 'Bio-Inputs & Agronomy',
      slug: 'bio-inputs-agronomy',
      description: 'Organic fertilizers, biopesticides, and soybean harvests.',
      order: 2,
    });
    const catChem = await ProductCategory.create({
      name: 'Specialty Auxiliaries & Solar',
      slug: 'specialty-auxiliaries-solar',
      description: 'ZDHC textile auxiliaries and renewable energy hardware.',
      order: 3,
    });

    // Products
    await Product.insertMany([
      {
        name: 'GRS Recycled & Organic Knitwear Program',
        slug: 'grs-recycled-organic-knitwear',
        divisionId: textileDiv._id,
        subsidiaryId: afwl._id,
        categoryId: catApparel._id,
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
        name: 'Vertically Integrated Knit Fabrics & Sewing Threads',
        slug: 'vertically-integrated-knit-fabrics-threads',
        divisionId: textileDiv._id,
        subsidiaryId: askml._id,
        categoryId: catApparel._id,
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
        name: 'Export IQF & Value-Added Black Tiger Shrimp',
        slug: 'export-iqf-value-added-shrimp',
        divisionId: foodDiv._id,
        subsidiaryId: afl._id,
        categoryId: catSeafood._id,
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
        name: 'Microbial Biofertilizers & Eco Biopesticides',
        slug: 'microbial-biofertilizers-biopesticides',
        divisionId: agroDiv._id,
        subsidiaryId: abbl._id,
        categoryId: catAgro._id,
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
        name: 'Matex ZDHC Textile & Leather Auxiliaries',
        slug: 'matex-zdhc-textile-leather-auxiliaries',
        divisionId: divDiv._id,
        subsidiaryId: mbl._id,
        categoryId: catChem._id,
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
    ]);

    // Services
    await Service.insertMany([
      {
        divisionId: textileDiv._id,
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
        divisionId: foodDiv._id,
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
        divisionId: divDiv._id,
        title: 'Commercial Solar & Biogas EPC Turnkey',
        slug: 'commercial-solar-biogas-epc',
        summary: 'Grid-connected rooftop solar and industrial biogas systems for factories and NGOs.',
        description:
          'Engineering assessment, inverter integration, and long-term maintenance for commercial decarbonization.',
        deliverables: ['Site yield audit', 'Grid-tie engineering', 'Performance monitoring'],
        order: 2,
        isPublished: true,
      },
    ]);
  }

  // 5. Sustainability & Certifications & CSR
  if ((await Sustainability.countDocuments()) === 0) {
    await Sustainability.create({
      overview:
        'Apex is a pioneer in sustainable manufacturing. Its sustainability efforts are driven by digitization, ecological cognizance, productivity, innovation, and adaptability.',
      greenManufacturing:
        'Our three-pronged mechanism addresses environmental friendliness, recyclable fiber innovation, and mainstreaming CSR into daily factory operations.',
      initiatives: [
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
          order: 0,
          isPublished: true,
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
          order: 1,
          isPublished: true,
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
          order: 2,
          isPublished: true,
        },
      ],
      images: [
        { url: '/images/division-chemicals.jpg', caption: 'Biological ETP & Solar Operations' },
        { url: '/images/division-textiles.jpg', caption: 'Energy-efficient Servo Knitting Floor' },
      ],
      reports: [],
      isPublished: true,
    });
  }

  if ((await Certification.countDocuments()) === 0) {
    await Certification.insertMany([
      { name: 'GOTS', scope: 'Organic Textile Standard', issuer: 'Global Standard', url: 'https://www.global-standard.org/', order: 0 },
      { name: 'BSCI', scope: 'Social Compliance', issuer: 'amfori BSCI', url: 'https://www.siscertifications.com/bsci-certification', order: 1 },
      { name: 'FSC', scope: 'Forest Stewardship', issuer: 'Forest Stewardship Council', url: 'https://fsc.org/en', order: 2 },
      { name: 'SMETA', scope: 'Sedex Ethical Trade Audit', issuer: 'Sedex', url: 'https://www.sedex.com/our-services/smeta-audit/', order: 3 },
      { name: 'OEKO-TEX', scope: 'Standard 100 Safety', issuer: 'OEKO-TEX Association', url: 'https://www.oeko-tex.com/en/', order: 4 },
      { name: 'Control Union', scope: 'Supply Chain Certification', issuer: 'Control Union', url: 'https://certifications.controlunion.com/', order: 5 },
      { name: 'IDFL', scope: 'Textile & Down Testing', issuer: 'IDFL Laboratory', url: 'https://idfl.com/', order: 6 },
      { name: 'Sedex', scope: 'Responsible Sourcing', issuer: 'Sedex Global', url: 'https://www.sedex.com/', order: 7 },
    ]);
  }

  if ((await CSR.countDocuments()) === 0) {
    await CSR.create({
      introduction:
        'We have mainstreamed corporate social responsibility into our daily operations and choose to holistically develop our employees and surrounding communities.',
      activities: [
        {
          title: 'ILO Fair Wage Method',
          category: 'Compensation Equity',
          impactMetric: '22,000+ Covered Staff',
          description:
            'Jointly developed with the International Labor Organization (ILO) to address wage disparity across the global garment manufacturing sector.',
          order: 0,
          isPublished: true,
        },
        {
          title: 'Certified On-Premises Daycare & Medical Support',
          category: 'Workforce Care',
          impactMetric: 'On-Site Childcare & Clinic',
          description:
            'Free safe drinking water, on-premises medical facilities, transport services for staff and families, and certified childcare caregivers for working mothers.',
          order: 1,
          isPublished: true,
        },
        {
          title: 'Annual Reforestation & Wellbeing Workshops',
          category: 'Community & Health',
          impactMetric: '1,000+ Trees / Year',
          description:
            'Planting over 1,000 trees annually alongside regular training sessions on financial literacy and family nutrition.',
          order: 2,
          isPublished: true,
        },
      ],
      socialInitiatives: [
        {
          title: 'International Labor Organization Wage Collaboration',
          partner: 'ILO',
          description: 'Structured wage architecture ensuring transparent progression and living-wage alignment.',
          order: 0,
          isPublished: true,
        },
      ],
      gallery: [{ url: '/images/division-agro.jpg', caption: 'Community agronomy & tree planting' }],
      reports: [],
      isPublished: true,
    });
  }

  // 6. Team Members
  if ((await TeamMember.countDocuments()) === 0) {
    await TeamMember.insertMany([
      {
        name: 'Corporate Board & Executive Committee',
        designation: 'Group Management Leadership',
        department: 'Board of Directors',
        biography:
          'Guiding strategic coordination, compliance, and export expansion across 15+ group enterprises since 1980.',
        order: 0,
        isPublished: true,
      },
      {
        name: 'Textile & Apparel Operations Directorate',
        designation: 'Manufacturing & Buyer Compliance',
        department: 'Textiles & Apparel',
        biography:
          'Overseeing vertical spinning, knitting, dyeing, printing, and EU/North American buyer partnerships.',
        order: 1,
        isPublished: true,
      },
      {
        name: 'Food & Agro Sciences Directorate',
        designation: 'Cold-Chain & Biological R&D',
        department: 'Foods & Agro',
        biography:
          'Leading export seafood quality systems, convenience food innovation, and sustainable agricultural inputs.',
        order: 2,
        isPublished: true,
      },
    ]);
  }

  // 7. Careers
  if ((await Career.countDocuments()) === 0) {
    await Career.insertMany([
      {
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
    ]);
  }

  // 8. Gallery (Corporate Documentaries)
  if ((await Gallery.countDocuments()) === 0) {
    await Gallery.insertMany([
      {
        title: 'Introduction to the Apex Textile Complex',
        category: 'Manufacturing Operations',
        mediaType: 'video',
        url: 'https://www.youtube.com/watch?v=fT5NoRSHkRI',
        youtubeId: 'fT5NoRSHkRI',
        duration: '04:18',
        description:
          'A guided walkthrough of vertically integrated knitting, dyeing, printing, and apparel assembly across our export textile complex.',
        order: 0,
        isPublished: true,
      },
      {
        title: 'Apex Holdings Limited — Corporate Documentary',
        category: 'Group Profile',
        mediaType: 'video',
        url: 'https://www.youtube.com/watch?v=DU-WkkxjeIE',
        youtubeId: 'DU-WkkxjeIE',
        duration: '06:42',
        description:
          'Tracing four decades of export growth from 1980 to our current multi-sector portfolio spanning foods, textiles, agro, and clean energy.',
        order: 1,
        isPublished: true,
      },
      {
        title: 'Workplace Health & Safety Protocols',
        category: 'Workforce Welfare',
        mediaType: 'video',
        url: 'https://www.youtube.com/watch?v=ZsHSrAHeMY4',
        youtubeId: 'ZsHSrAHeMY4',
        duration: '03:15',
        description:
          'Overview of WHO-aligned occupational health practices, medical facilities, and factory floor safety standards across group plants.',
        order: 2,
        isPublished: true,
      },
    ]);
  }

  // 9. Testimonials
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany([
      {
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
    ]);
  }

  // 10. Website Settings
  if ((await WebsiteSettings.countDocuments()) === 0) {
    await WebsiteSettings.create({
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
        { label: 'Product Catalog', href: '/products' },
        { label: 'Sustainability', href: '/sustainability' },
        { label: 'CSR', href: '/csr' },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
      ],
    });
  }

  // 11. Tracking Settings
  if ((await TrackingSettings.countDocuments()) === 0) {
    await TrackingSettings.create({
      gtmEnabled: false,
      gtmContainerId: '',
      ga4Enabled: false,
      ga4MeasurementId: '',
      preferGtmOverDirectGa4: true,
      requireCookieConsent: true,
    });
  }

  // 12. SEO Settings
  if ((await SEOSettings.countDocuments()) === 0) {
    await SEOSettings.insertMany([
      {
        pageKey: 'home',
        slug: '/',
        title: 'Apex Holdings Limited | Diversified Manufacturing & Export Group, Bangladesh',
        metaDescription:
          'Apex Holdings Limited manages 15+ export-oriented enterprises across Textiles & Apparel, Frozen Foods, Agro Sciences, Specialty Chemicals, and Renewable Energy.',
        keywords: ['Apex Holdings Limited', 'Bangladesh manufacturing group', 'export apparel', 'frozen seafood'],
        ogTitle: 'Apex Holdings Limited | Diversified Manufacturing & Export Group',
        ogDescription: 'Coordinating export-oriented industrial enterprises in Bangladesh since 1980.',
        ogImage: '/images/hero-tower.jpg',
        twitterCard: 'summary_large_image',
        robotsIndex: true,
        robotsFollow: true,
      },
      {
        pageKey: 'about',
        slug: '/about',
        title: 'About Us | Apex Holdings Limited',
        metaDescription:
          'Learn about Apex Holdings Limited’s history since 1980, corporate governance, mission, vision, and 22,000+ workforce in Bangladesh.',
        keywords: ['Apex Holdings history', 'corporate profile Dhaka'],
      },
      {
        pageKey: 'divisions',
        slug: '/divisions',
        title: 'Our Businesses & Subsidiaries | Apex Holdings Limited',
        metaDescription:
          'Explore our four core divisions: Textiles & Apparel, Food & Frozen Seafood, Agro & Agriscience, and Specialty Chemicals & Renewable Energy.',
        keywords: ['Apex Fashion Wear', 'Apex Foods Limited', 'Matex Bangladesh'],
      },
      {
        pageKey: 'products',
        slug: 'products',
        title: 'Export Product Portfolio | Apex Holdings Limited',
        metaDescription:
          'Browse certified knitwear, IQF frozen shrimp, biofertilizers, and ZDHC textile auxiliaries with downloadable technical specifications.',
        keywords: ['Bangladesh export products', 'GOTS knitwear', 'IQF shrimp'],
      },
    ]);
  }
}
