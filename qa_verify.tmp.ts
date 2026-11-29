import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDatabase } from './backend/src/config/db';
import {
  About,
  ActivityLog,
  Admin,
  BusinessDivision,
  Career,
  Certification,
  ContactInquiry,
  CSR,
  Gallery,
  HeroSlide,
  JobApplication,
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
} from './backend/src/models';

const BASE = 'http://localhost:3001';
const API = `${BASE}/api/v1`;

interface Jar {
  cookieHeader: string;
}

async function req(
  path: string,
  options: RequestInit & { jar?: Jar; origin?: string } = {}
): Promise<{ status: number; json: any; text: string; setCookie: string[] }> {
  const { jar, origin, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (origin) headers.set('Origin', origin);
  if (jar?.cookieHeader) headers.set('Cookie', jar.cookieHeader);
  if (rest.body && typeof rest.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API}${path}`, { ...rest, headers });
  const setCookie = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  if (jar && setCookie.length > 0) {
    const map = new Map<string, string>();
    for (const part of jar.cookieHeader.split(';').map((s) => s.trim()).filter(Boolean)) {
      const idx = part.indexOf('=');
      if (idx > 0) map.set(part.slice(0, idx), part.slice(idx + 1));
    }
    for (const sc of setCookie) {
      const kv = sc.split(';')[0];
      const idx = kv.indexOf('=');
      if (idx > 0) {
        const k = kv.slice(0, idx);
        const v = kv.slice(idx + 1);
        if (v === '') map.delete(k);
        else map.set(k, v);
      }
    }
    jar.cookieHeader = Array.from(map.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }

  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: res.status, json, text, setCookie };
}

async function main() {
  const results: Record<string, any> = {};

  // 1. DATABASE CONNECTION & ALL 21 MODELS AUDIT
  const connected = await connectDatabase();
  assert.equal(connected, true, 'MongoDB Atlas must connect');

  const counts = {
    Admin: await Admin.countDocuments(),
    HeroSlide: await HeroSlide.countDocuments(),
    About: await About.countDocuments(),
    BusinessDivision: await BusinessDivision.countDocuments(),
    Subsidiary: await Subsidiary.countDocuments(),
    ProductCategory: await ProductCategory.countDocuments(),
    Product: await Product.countDocuments(),
    Service: await Service.countDocuments(),
    Sustainability: await Sustainability.countDocuments(),
    Certification: await Certification.countDocuments(),
    CSR: await CSR.countDocuments(),
    TeamMember: await TeamMember.countDocuments(),
    Gallery: await Gallery.countDocuments(),
    Testimonial: await Testimonial.countDocuments(),
    Career: await Career.countDocuments(),
    JobApplication: await JobApplication.countDocuments(),
    ContactInquiry: await ContactInquiry.countDocuments(),
    SEOSettings: await SEOSettings.countDocuments(),
    TrackingSettings: await TrackingSettings.countDocuments(),
    WebsiteSettings: await WebsiteSettings.countDocuments(),
    ActivityLog: await ActivityLog.countDocuments(),
  };
  results.initialSeedCounts = counts;

  // Test Mongoose required-field validation
  let validationFailed = false;
  try {
    await BusinessDivision.create({ name: 'Broken' });
  } catch (err: any) {
    validationFailed = err?.name === 'ValidationError';
  }
  assert.equal(validationFailed, true, 'Mongoose schema must enforce required fields');

  // Test ObjectId populate
  const sampleProduct = await Product.findOne().populate('divisionId', 'name slug').lean();
  assert.ok(sampleProduct && (sampleProduct.divisionId as any)?.name, 'Product ObjectId populate must resolve divisionId');

  // 2. INITIAL SETUP + AUTH + COOKIE + PASSWORD HASHING
  const setupStatusPre = await req('/auth/setup-status');
  results.setupStatusPre = setupStatusPre.json?.data;

  const superJar: Jar = { cookieHeader: '' };
  const adminEmail = 'qa-super@apexholdings-qa.local';
  const adminPass = 'ApexQA#2026Strong!';

  if (setupStatusPre.json?.data?.needsSetup) {
    const setupRes = await req('/auth/setup', {
      method: 'POST',
      jar: superJar,
      body: JSON.stringify({ name: 'QA Super Admin', email: adminEmail, password: adminPass }),
    });
    assert.equal(setupRes.status, 201, `Setup failed: ${setupRes.text}`);
    assert.ok(
      setupRes.setCookie.some((c) => c.includes('HttpOnly') && c.includes('apex_admin_token')),
      'Auth cookie must be HttpOnly'
    );
    // Setup cannot be run a second time
    const repeatSetup = await req('/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ name: 'Attacker', email: 'hack@test.local', password: 'Password123!' }),
    });
    assert.equal(repeatSetup.status, 403, 'Repeat /auth/setup must be blocked with 403');
  } else {
    throw new Error('Expected empty Admin collection before initial QA setup test.');
  }

  // Verify bcrypt password hash stored cleanly in DB (not plaintext, and select:false by default)
  const adminNoHash = await Admin.findOne({ email: adminEmail }).lean();
  assert.equal(adminNoHash?.passwordHash, undefined, 'passwordHash must be excluded by default');
  const adminDbDoc = await Admin.findOne({ email: adminEmail }).select('+passwordHash').lean();
  assert.ok(adminDbDoc && adminDbDoc.passwordHash.startsWith('$2'), 'Password must be bcrypt-hashed');

  // Unauthenticated /auth/me rejected
  const unauthMe = await req('/auth/me');
  assert.equal(unauthMe.status, 401);

  // Authenticated /auth/me succeeds with cookie
  const authMe = await req('/auth/me', { jar: superJar });
  assert.equal(authMe.status, 200);
  assert.equal(authMe.json.data.role, 'super_admin');

  // Profile update validation + persistence
  const profUpd = await req('/auth/profile', {
    method: 'PATCH',
    jar: superJar,
    body: JSON.stringify({ name: 'QA Super Verified', designation: 'Chief QA Auditor' }),
  });
  assert.equal(profUpd.status, 200);
  assert.equal(profUpd.json.data.name, 'QA Super Verified');
  assert.equal(profUpd.json.data.passwordHash, undefined, 'Profile response must never leak passwordHash');

  // Invalid URL on profile avatar rejected by Zod
  const badAvatar = await req('/auth/profile', {
    method: 'PATCH',
    jar: superJar,
    body: JSON.stringify({ avatarUrl: 'javascript:alert(1)' }),
  });
  assert.equal(badAvatar.status, 400);

  // 3. RBAC & ADMIN USER LIFECYCLE + SELF-DELETE GUARD + LOCKOUT + PASSWORD RESET
  const editorEmail = 'qa-editor@apexholdings-qa.local';
  const modEmail = 'qa-mod@apexholdings-qa.local';
  const viewerEmail = 'qa-viewer@apexholdings-qa.local';
  const rolePass = 'RolePass#2026';

  const createEditor = await req('/admins', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({ name: 'QA Editor', email: editorEmail, password: rolePass, role: 'editor' }),
  });
  const createMod = await req('/admins', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({ name: 'QA Moderator', email: modEmail, password: rolePass, role: 'moderator' }),
  });
  const createViewer = await req('/admins', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({ name: 'QA Viewer', email: viewerEmail, password: rolePass, role: 'viewer' }),
  });
  assert.equal(createEditor.status, 201);
  assert.equal(createMod.status, 201);
  assert.equal(createViewer.status, 201);

  const editorJar: Jar = { cookieHeader: '' };
  const modJar: Jar = { cookieHeader: '' };
  const viewerJar: Jar = { cookieHeader: '' };
  assert.equal((await req('/auth/login', { method: 'POST', jar: editorJar, body: JSON.stringify({ email: editorEmail, password: rolePass }) })).status, 200);
  assert.equal((await req('/auth/login', { method: 'POST', jar: modJar, body: JSON.stringify({ email: modEmail, password: rolePass }) })).status, 200);
  assert.equal((await req('/auth/login', { method: 'POST', jar: viewerJar, body: JSON.stringify({ email: viewerEmail, password: rolePass }) })).status, 200);

  // RBAC checks
  assert.equal((await req('/admins', { jar: editorJar })).status, 403, 'Editor must not list admins');
  assert.equal((await req(`/admins/${createViewer.json.data._id}`, { method: 'DELETE', jar: editorJar })).status, 403, 'Editor must not delete admins');
  assert.equal((await req(`/admins/${adminDbDoc._id}`, { method: 'DELETE', jar: superJar })).status, 400, 'Super admin cannot delete own active session');
  assert.equal((await req('/hero', { method: 'POST', jar: viewerJar, body: JSON.stringify({ title: 'X', backgroundImage: '/images/hero-tower.jpg' }) })).status, 403, 'Viewer cannot create hero');
  assert.equal((await req('/hero', { method: 'POST', jar: modJar, body: JSON.stringify({ title: 'X', backgroundImage: '/images/hero-tower.jpg' }) })).status, 403, 'Moderator cannot create hero');

  // CORS & CSRF checks
  const corsRes = await req('/hero', {
    method: 'POST',
    jar: superJar,
    origin: 'https://evil-attacker.example',
    body: JSON.stringify({ title: 'CORS Test', backgroundImage: '/images/hero-tower.jpg' }),
  });
  assert.equal(corsRes.status, 403, 'Disallowed Origin must trigger CORS 403');

  const csrfRes = await req('/hero', {
    method: 'POST',
    jar: superJar,
    origin: 'https://evil-preview.vercel.app',
    body: JSON.stringify({ title: 'CSRF Test', backgroundImage: '/images/hero-tower.jpg' }),
  });
  assert.equal(csrfRes.status, 403, 'Cross-host Origin must trigger CSRF 403');

  // Lockout test on viewer account (5 wrong logins -> locked)
  for (let i = 0; i < 5; i++) {
    await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: viewerEmail, password: 'WrongPassword!' }),
    });
  }
  const lockedLogin = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: viewerEmail, password: rolePass }),
  });
  assert.equal(lockedLogin.status, 423, '5 failed attempts must lock account with 423');

  // Change password test on editor
  const chgPass = await req('/auth/change-password', {
    method: 'POST',
    jar: editorJar,
    body: JSON.stringify({ currentPassword: rolePass, newPassword: 'NewEditor#2026' }),
  });
  assert.equal(chgPass.status, 200);

  // Forgot password endpoint must not leak reset token & must return 200 generically
  const forgotRes = await req('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: editorEmail }),
  });
  assert.equal(forgotRes.status, 200);
  assert.equal(forgotRes.json.resetToken, undefined, 'Must not expose reset token when SMTP unconfigured');

  // 4. VALIDATE ALL 23 MODULES CRUD + UNPUBLISHED FILTERING + MEDIA MIME CHECKS
  // Upload SVG & EXE rejection
  const fdSvg = new FormData();
  fdSvg.append('file', new Blob(['<svg onload="alert(1)"/>'], { type: 'image/svg+xml' }), 'xss.svg');
  const svgUpload = await fetch(`${API}/media/upload`, {
    method: 'POST',
    headers: { Cookie: superJar.cookieHeader, 'X-Requested-With': 'XMLHttpRequest' },
    body: fdSvg,
  });
  assert.ok(svgUpload.status >= 400 && svgUpload.status < 500, 'SVG upload must be rejected');

  const fdPng = new FormData();
  const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  fdPng.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test.png');
  const pngUpload = await fetch(`${API}/media/upload`, {
    method: 'POST',
    headers: { Cookie: superJar.cookieHeader, 'X-Requested-With': 'XMLHttpRequest' },
    body: fdPng,
  });
  const pngUploadJson = await pngUpload.json();
  results.cloudinaryStatusWithoutCreds = { status: pngUpload.status, body: pngUploadJson };

  // Hero CRUD + disabled exclusion
  const heroCreate = await req('/hero', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({
      title: '__qa_Hero_Slide',
      subtitle: 'QA Verification',
      backgroundImage: '/images/hero-tower.jpg',
      ctaLabel: 'Explore',
      ctaHref: '#divisions',
      isEnabled: false,
      order: 99,
    }),
  });
  assert.equal(heroCreate.status, 201, `Hero #hash URL failed: ${heroCreate.text}`);
  const pubHero1 = await req('/hero');
  assert.equal(pubHero1.json.data.some((h: any) => h._id === heroCreate.json.data._id), false, 'Disabled hero must be hidden publicly');
  await req(`/hero/${heroCreate.json.data._id}`, {
    method: 'PUT',
    jar: superJar,
    body: JSON.stringify({ isEnabled: true, title: '__qa_Hero_Enabled' }),
  });
  const pubHero2 = await req('/hero');
  assert.equal(pubHero2.json.data.some((h: any) => h.title === '__qa_Hero_Enabled'), true, 'Enabled hero must appear publicly');
  await req(`/hero/${heroCreate.json.data._id}`, { method: 'DELETE', jar: superJar });

  // Division + Subsidiary + Category + Product CRUD + Pagination + Filtering
  const divCreate = await req('/divisions', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({
      name: '__qa_Division',
      shortTitle: '__qa_Div',
      summary: 'QA test industrial division summary.',
      isPublished: false,
    }),
  });
  assert.equal(divCreate.status, 201);
  assert.equal((await req('/divisions')).json.data.some((d: any) => d._id === divCreate.json.data._id), false);
  await req(`/divisions/${divCreate.json.data._id}`, { method: 'PUT', jar: superJar, body: JSON.stringify({ isPublished: true }) });
  assert.equal((await req('/divisions')).json.data.some((d: any) => d._id === divCreate.json.data._id), true);

  const subCreate = await req('/subsidiaries', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({
      divisionId: divCreate.json.data._id,
      name: '__qa_Subsidiary',
      focus: 'QA Export Lines',
      description: 'QA Subsidiary operational description.',
      isPublished: false,
    }),
  });
  assert.equal(subCreate.status, 201);
  assert.equal((await req('/subsidiaries')).json.data.some((s: any) => s._id === subCreate.json.data._id), false);

  const catCreate = await req('/products/categories', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({ name: '__qa_Category' }),
  });
  assert.equal(catCreate.status, 201);

  const prodCreate = await req('/products', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({
      name: '__qa_Export_Product',
      divisionId: divCreate.json.data._id,
      subsidiaryId: subCreate.json.data._id,
      categoryId: catCreate.json.data._id,
      shortDescription: 'QA short description for catalog testing.',
      description: 'QA full technical description for export product verification.',
      technicalSpecs: [{ key: 'GSM', value: '220' }],
      tags: ['__qa_tag'],
      status: 'draft',
    }),
  });
  assert.equal(prodCreate.status, 201);
  assert.equal((await req('/products?search=__qa_Export_Product')).json.data.length, 0, 'Draft product hidden publicly');

  const prodAdminSearch = await req('/products/admin?search=__qa_Export_Product&status=draft', { jar: superJar });
  assert.equal(prodAdminSearch.json.data.length, 1);
  assert.equal(prodAdminSearch.json.pagination.total, 1);

  await req(`/products/${prodCreate.json.data._id}`, { method: 'PUT', jar: superJar, body: JSON.stringify({ status: 'published' }) });
  const pubProd = await req(`/products/${prodCreate.json.data.slug}`);
  assert.equal(pubProd.status, 200);
  assert.equal(pubProd.json.data.name, '__qa_Export_Product');

  // Service CRUD
  const srvCreate = await req('/services', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({
      divisionId: divCreate.json.data._id,
      title: '__qa_Service_Item',
      summary: 'QA service summary description.',
      deliverables: ['ISO QA Check'],
      isPublished: false,
    }),
  });
  assert.equal(srvCreate.status, 201);
  assert.equal((await req('/services')).json.data.some((s: any) => s._id === srvCreate.json.data._id), false);
  await req(`/services/${srvCreate.json.data._id}`, { method: 'DELETE', jar: superJar });

  // Certification, Team, Gallery, Testimonial CRUD
  const certCreate = await req('/certifications', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({ name: '__qa_CERT', scope: 'QA Audit Scope', isPublished: true }),
  });
  assert.equal(certCreate.status, 201);
  await req(`/certifications/${certCreate.json.data._id}`, { method: 'PUT', jar: superJar, body: JSON.stringify({ scope: 'Updated QA Scope' }) });
  await req(`/certifications/${certCreate.json.data._id}`, { method: 'DELETE', jar: superJar });

  const teamCreate = await req('/team', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({ name: '__qa_Director', designation: 'QA Lead', isPublished: false }),
  });
  assert.equal(teamCreate.status, 201);
  assert.equal((await req('/team')).json.data.some((t: any) => t._id === teamCreate.json.data._id), false);
  await req(`/team/${teamCreate.json.data._id}`, { method: 'DELETE', jar: superJar });

  const galCreate = await req('/gallery', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({ title: '__qa_Asset', url: '/images/hero-tower.jpg', mediaType: 'image', isPublished: false }),
  });
  assert.equal(galCreate.status, 201);
  assert.equal((await req('/gallery')).json.data.some((g: any) => g._id === galCreate.json.data._id), false);
  await req(`/gallery/${galCreate.json.data._id}`, { method: 'DELETE', jar: superJar });

  const testCreate = await req('/testimonials', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({
      authorName: '__qa_Buyer',
      role: 'VP Sourcing',
      company: 'QA Retail',
      quote: 'Reliable manufacturing capacity and compliance verification.',
      rating: 5,
      isPublished: false,
    }),
  });
  assert.equal(testCreate.status, 201);
  assert.equal((await req('/testimonials')).json.data.some((t: any) => t._id === testCreate.json.data._id), false);
  await req(`/testimonials/${testCreate.json.data._id}`, { method: 'DELETE', jar: superJar });

  // Career + Application ('reviewing' & 'interviewed') + Contact Inquiry + CSV
  const jobCreate = await req('/career', {
    method: 'POST',
    jar: superJar,
    body: JSON.stringify({
      title: '__qa_Engineer',
      department: 'Engineering',
      employmentType: 'Full-Time',
      location: 'Dhaka',
      description: 'QA role specification exceeding ten chars.',
      status: 'open',
      isPublished: true,
    }),
  });
  assert.equal(jobCreate.status, 201);

  const appFd = new FormData();
  appFd.append('careerId', jobCreate.json.data._id);
  appFd.append('category', 'Engineering');
  appFd.append('candidateName', '__qa_Candidate');
  appFd.append('candidateEmail', 'qa-cand@example.com');
  appFd.append('phone', '+8801711000000');
  appFd.append('gender', 'Female');
  appFd.append('coverNote', 'Interested in industrial engineering.');
  const appSubRes = await fetch(`${API}/career/apply`, {
    method: 'POST',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    body: appFd,
  });
  const appSubJson = await appSubRes.json();
  assert.equal(appSubRes.status, 201, `Job apply failed: ${JSON.stringify(appSubJson)}`);

  const appId = appSubJson.data.id;
  for (const st of ['reviewing', 'shortlisted', 'interviewed'] as const) {
    const patchApp = await req(`/career/applications/${appId}`, {
      method: 'PATCH',
      jar: modJar,
      body: JSON.stringify({ status: st, adminNotes: `Moved to ${st}` }),
    });
    assert.equal(patchApp.status, 200, `Application status ${st} failed: ${patchApp.text}`);
  }
  await req(`/career/applications/${appId}`, { method: 'DELETE', jar: modJar });
  await req(`/career/${jobCreate.json.data._id}`, { method: 'DELETE', jar: superJar });

  const inqRes = await req('/inquiries', {
    method: 'POST',
    body: JSON.stringify({
      fullName: '__qa_Inquiry_User',
      companyName: 'QA Buyer Corp',
      email: 'qa-buyer@example.com',
      interestedDivision: 'Textiles & Apparel',
      interestedProduct: '__qa_Export_Product',
      subject: 'QA Sourcing',
      message: 'We want 50,000 units per quarter under OEKO-TEX.',
    }),
  });
  assert.equal(inqRes.status, 201);
  const inqId = inqRes.json.data.id;
  const inqPatch = await req(`/inquiries/${inqId}`, {
    method: 'PATCH',
    jar: modJar,
    body: JSON.stringify({ status: 'In Progress', adminNotes: 'Assigned to export desk' }),
  });
  assert.equal(inqPatch.status, 200);
  const csvRes = await req('/inquiries/export/csv', { jar: superJar });
  assert.equal(csvRes.status, 200);
  assert.ok(csvRes.text.includes('__qa_Inquiry_User'), 'CSV export must include saved inquiry');
  await req(`/inquiries/${inqId}`, { method: 'DELETE', jar: superJar });

  // Cleanup Product/Category/Subsidiary/Division
  await req(`/products/${prodCreate.json.data._id}`, { method: 'DELETE', jar: superJar });
  await req(`/products/categories/${catCreate.json.data._id}`, { method: 'DELETE', jar: superJar });
  await req(`/subsidiaries/${subCreate.json.data._id}`, { method: 'DELETE', jar: superJar });
  await req(`/divisions/${divCreate.json.data._id}`, { method: 'DELETE', jar: superJar });

  // 5. DYNAMIC SEO SSR VERIFICATION + TRACKING TEST + ANALYTICS + ACTIVITY LOGS
  const seoUpsert = await req('/seo', {
    method: 'PUT',
    jar: superJar,
    body: JSON.stringify({
      pageKey: 'about',
      slug: '/about',
      title: '__QA Dynamic About Title | Apex Holdings Limited',
      metaDescription: '__QA Dynamic Meta Description from MongoDB',
      ogTitle: '__QA OG Title',
      ogDescription: '__QA OG Description',
      robotsIndex: true,
      robotsFollow: true,
      structuredDataJson: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Apex Holdings Limited QA Verified',
      }),
    }),
  });
  assert.equal(seoUpsert.status, 200, `SEO upsert failed: ${seoUpsert.text}`);

  const aboutHtml = await (await fetch(`${BASE}/about`)).text();
  assert.ok(aboutHtml.includes('__QA Dynamic About Title | Apex Holdings Limited'), 'SSR /about must reflect dynamic DB <title>');
  assert.ok(aboutHtml.includes('__QA Dynamic Meta Description from MongoDB'), 'SSR /about must reflect dynamic DB meta description');
  assert.ok(aboutHtml.includes('Apex Holdings Limited QA Verified'), 'SSR /about must inject sanitized JSON-LD script');

  // Remove SEO test override
  await req(`/seo/${seoUpsert.json.data._id}`, { method: 'DELETE', jar: superJar });

  // Verify sitemap.xml & robots.txt
  const sitemapXml = await (await fetch(`${BASE}/sitemap.xml`)).text();
  assert.ok(sitemapXml.includes('<urlset') && sitemapXml.includes('/divisions/'), 'sitemap.xml must render dynamic routes');
  const robotsTxt = await (await fetch(`${BASE}/robots.txt`)).text();
  assert.ok(robotsTxt.includes('Disallow: /admin'), 'robots.txt must disallow /admin');

  // Verify /tracking/test deduplication diagnostic
  const origTracking = (await req('/tracking/admin', { jar: superJar })).json.data;
  await req('/tracking', {
    method: 'PUT',
    jar: superJar,
    body: JSON.stringify({
      gtmEnabled: true,
      gtmContainerId: 'GTM-QA12345',
      ga4Enabled: true,
      ga4MeasurementId: 'G-QA12345678',
      preferGtmOverDirectGa4: true,
      metaPixelEnabled: true,
      metaPixelId: '123456789012345',
      requireCookieConsent: true,
    }),
  });
  const trackTest = await req('/tracking/test', { jar: superJar });
  assert.equal(trackTest.status, 200);
  assert.equal(trackTest.json.data.dedupMode, 'GTM handles GA4 (direct gtag suppressed)');
  // Restore original tracking config
  await req('/tracking', {
    method: 'PUT',
    jar: superJar,
    body: JSON.stringify({
      gtmEnabled: origTracking?.gtmEnabled ?? false,
      gtmContainerId: origTracking?.gtmContainerId ?? '',
      ga4Enabled: origTracking?.ga4Enabled ?? false,
      ga4MeasurementId: origTracking?.ga4MeasurementId ?? '',
      preferGtmOverDirectGa4: origTracking?.preferGtmOverDirectGa4 ?? true,
      metaPixelEnabled: origTracking?.metaPixelEnabled ?? false,
      metaPixelId: origTracking?.metaPixelId ?? '',
      requireCookieConsent: origTracking?.requireCookieConsent ?? true,
    }),
  });

  // Check analytics & activity logs (confirm adminName is recorded!)
  const analyticsRes = await req('/analytics', { jar: superJar });
  assert.equal(analyticsRes.status, 200);
  const logsRes = await req('/activity-logs?limit=10', { jar: superJar });
  assert.equal(logsRes.status, 200);
  assert.ok(logsRes.json.data.some((l: any) => Boolean(l.adminName)), 'ActivityLogs must persist adminName');

  results.analyticsSummary = analyticsRes.json.data?.totals;
  results.recentLogSample = logsRes.json.data.slice(0, 3).map((l: any) => ({
    adminName: l.adminName,
    action: l.action,
    module: l.module,
  }));

  // Cleanup QA admin accounts & QA activity logs created during test
  await Admin.deleteMany({
    email: { $in: [adminEmail, editorEmail, modEmail, viewerEmail] },
  });
  await ActivityLog.deleteMany({
    $or: [
      { adminEmail: { $in: [adminEmail, editorEmail, modEmail, viewerEmail] } },
      { summary: /__qa_|QA/i },
    ],
  });

  results.allChecksPassed = true;
  console.log(JSON.stringify(results, null, 2));
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('QA_FAIL:', err);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
