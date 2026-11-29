'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Briefcase,
  Building2,
  ExternalLink,
  Factory,
  FileText,
  Globe,
  HeartHandshake,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Leaf,
  Loader2,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Navigation,
  Package,
  PhoneCall,
  Settings,
  Shield,
  SlidersHorizontal,
  Tag,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { AdminToast, type ToastMessage } from '@/components/admin/AdminUI';
import {
  DivisionsModule,
  ProductsModule,
  ServicesModule,
  SubsidiariesModule,
} from '@/components/admin/BusinessModules';
import { AboutModule, HeroModule, NavbarModule } from '@/components/admin/ContentModules';
import {
  CareersModule,
  ContactPageModule,
  InquiriesModule,
} from '@/components/admin/EngagementModules';
import {
  CSRModule,
  GalleryModule,
  SustainabilityModule,
  TeamModule,
  TestimonialsModule,
} from '@/components/admin/ImpactModules';
import OverviewModule from '@/components/admin/OverviewModule';
import {
  ActivityLogsModule,
  AdminProfileModule,
  AdminUsersModule,
  SeoModule,
  TrackingModule,
  WebsiteSettingsModule,
} from '@/components/admin/SystemModules';
import { AUTH_EXPIRED_EVENT, apiFetch, setInMemoryAuthToken } from '@/lib/api-client';

interface CurrentAdmin {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'editor' | 'moderator' | 'viewer';
  designation: string;
  avatarUrl?: string;
}

interface NavItem {
  id: string;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
}

const ADMIN_MODULES: NavItem[] = [
  { id: 'overview', label: 'Dashboard Overview', group: 'Overview', icon: LayoutDashboard },
  { id: 'hero', label: 'Hero Section', group: 'Core Website', icon: SlidersHorizontal },
  { id: 'navbar', label: 'Navbar Links', group: 'Core Website', icon: Navigation },
  { id: 'about', label: 'About Page', group: 'Core Website', icon: FileText },
  { id: 'divisions', label: 'Business Divisions', group: 'Businesses & Catalog', icon: Building2 },
  { id: 'subsidiaries', label: 'Subsidiaries', group: 'Businesses & Catalog', icon: Factory },
  { id: 'products', label: 'Products & Specs', group: 'Businesses & Catalog', icon: Package },
  { id: 'services', label: 'B2B Services', group: 'Businesses & Catalog', icon: Layers },
  { id: 'sustainability', label: 'Sustainability & Audits', group: 'Impact & People', icon: Leaf },
  { id: 'csr', label: 'CSR Programs', group: 'Impact & People', icon: HeartHandshake },
  { id: 'team', label: 'Leadership Team', group: 'Impact & People', icon: Users },
  { id: 'gallery', label: 'Gallery / Media', group: 'Impact & People', icon: ImageIcon },
  { id: 'testimonials', label: 'Testimonials', group: 'Impact & People', icon: MessageSquareQuote },
  { id: 'contact', label: 'Contact Directory', group: 'Engagement & HR', icon: PhoneCall },
  { id: 'inquiries', label: 'Contact Inquiries', group: 'Engagement & HR', icon: Mail },
  { id: 'careers', label: 'Careers & Applicants', group: 'Engagement & HR', icon: Briefcase },
  { id: 'seo', label: 'SEO Management', group: 'Marketing & Analytics', icon: Globe },
  { id: 'analytics', label: 'GTM & Google Analytics', group: 'Marketing & Analytics', icon: BarChart3 },
  { id: 'pixel', label: 'Facebook / Meta Pixel', group: 'Marketing & Analytics', icon: Tag },
  { id: 'settings', label: 'Website Settings', group: 'System & Security', icon: Settings },
  { id: 'profile', label: 'Admin Profile', group: 'System & Security', icon: UserCheck },
  { id: 'admins', label: 'User / Admin RBAC', group: 'System & Security', icon: Shield, superAdminOnly: true },
  { id: 'logs', label: 'Activity Logs', group: 'System & Security', icon: Activity },
];

const GROUPS = [
  'Overview',
  'Core Website',
  'Businesses & Catalog',
  'Impact & People',
  'Engagement & HR',
  'Marketing & Analytics',
  'System & Security',
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<CurrentAdmin | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeModule, setActiveModule] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchCurrentAdmin = useCallback(() => {
    apiFetch<CurrentAdmin>('/auth/me')
      .then((res) => {
        if (!res.data) throw new Error('Unauthenticated');
        setAdmin(res.data);
      })
      .catch(() => {
        router.replace('/admin/login');
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, [router]);

  useEffect(() => {
    fetchCurrentAdmin();
  }, [fetchCurrentAdmin]);

  useEffect(() => {
    const handleExpired = () => {
      setInMemoryAuthToken(null);
      setAdmin(null);
      router.replace('/admin/login?expired=1');
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, [router]);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore error and clear token
    }
    setInMemoryAuthToken(null);
    router.replace('/admin/login');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-sky-700 dark:text-sky-400" />
        Verifying administrator session...
      </div>
    );
  }

  if (!admin) return null;

  const activeNav = ADMIN_MODULES.find((m) => m.id === activeModule) || ADMIN_MODULES[0];

  const renderModule = () => {
    switch (activeModule) {
      case 'overview':
        return <OverviewModule onNavigate={(id) => setActiveModule(id)} />;
      case 'hero':
        return <HeroModule notify={notify} />;
      case 'navbar':
        return <NavbarModule notify={notify} />;
      case 'about':
        return <AboutModule notify={notify} />;
      case 'divisions':
        return <DivisionsModule notify={notify} />;
      case 'subsidiaries':
        return <SubsidiariesModule notify={notify} />;
      case 'products':
        return <ProductsModule notify={notify} />;
      case 'services':
        return <ServicesModule notify={notify} />;
      case 'sustainability':
        return <SustainabilityModule notify={notify} />;
      case 'csr':
        return <CSRModule notify={notify} />;
      case 'team':
        return <TeamModule notify={notify} />;
      case 'gallery':
        return <GalleryModule notify={notify} />;
      case 'testimonials':
        return <TestimonialsModule notify={notify} />;
      case 'contact':
        return <ContactPageModule notify={notify} />;
      case 'inquiries':
        return <InquiriesModule notify={notify} />;
      case 'careers':
        return <CareersModule notify={notify} />;
      case 'seo':
        return <SeoModule notify={notify} />;
      case 'analytics':
        return <TrackingModule notify={notify} initialFocus="gtm" />;
      case 'pixel':
        return <TrackingModule notify={notify} initialFocus="meta" />;
      case 'settings':
        return <WebsiteSettingsModule notify={notify} />;
      case 'profile':
        return (
          <AdminProfileModule
            admin={admin}
            notify={notify}
            onProfileUpdated={fetchCurrentAdmin}
          />
        );
      case 'admins':
        return <AdminUsersModule notify={notify} currentAdminId={admin.id} />;
      case 'logs':
        return <ActivityLogsModule notify={notify} />;
      default:
        return <OverviewModule onNavigate={(id) => setActiveModule(id)} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 dark:bg-slate-950/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (Fixed 256px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 shrink-0 dark:border-slate-800">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/images/apex-logo.png"
              alt="Apex Holdings CMS"
              width={145}
              height={28}
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain dark:invert"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {GROUPS.map((groupName) => {
            const items = ADMIN_MODULES.filter(
              (m) =>
                m.group === groupName &&
                (!m.superAdminOnly || admin.role === 'super_admin')
            );
            if (items.length === 0) return null;

            return (
              <div key={groupName}>
                <div className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {groupName}
                </div>
                <div className="mt-1.5 space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeModule === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveModule(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-slate-900 text-white dark:bg-sky-600 dark:text-white'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-sky-300 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 text-xs dark:border-slate-800">
          <div className="font-semibold text-slate-900 truncate dark:text-white">{admin.name}</div>
          <div className="text-[11px] text-slate-500 truncate dark:text-slate-400">
            {admin.designation} · {admin.role}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8 shrink-0 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 dark:border-slate-700 dark:text-slate-300 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 truncate dark:text-slate-400">
              <span className="hidden sm:inline">Apex CMS</span>
              <span className="hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate dark:text-white">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-red-950/60 dark:hover:text-red-300 dark:hover:border-red-900/60 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {renderModule()}
        </main>
      </div>

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
