'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Package, Search } from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';
import { apiFetch } from '@/lib/api-client';
import {
  FALLBACK_DIVISIONS,
  type DynamicDivision,
  type DynamicProduct,
} from '@/lib/public-data';

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
}

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const initialDivisionId = searchParams?.get('divisionId') || '';

  const [products, setProducts] = useState<DynamicProduct[]>([]);
  const [divisions, setDivisions] = useState<DynamicDivision[]>(FALLBACK_DIVISIONS);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [divisionId, setDivisionId] = useState(initialDivisionId);
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('order');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    Promise.allSettled([
      apiFetch<DynamicDivision[]>('/divisions'),
      apiFetch<CategoryItem[]>('/products/categories'),
    ]).then(([divRes, catRes]) => {
      if (divRes.status === 'fulfilled' && divRes.value.data?.length) {
        setDivisions(divRes.value.data);
      }
      if (catRes.status === 'fulfilled' && catRes.value.data?.length) {
        setCategories(catRes.value.data);
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    qs.set('page', String(page));
    qs.set('limit', '12');
    qs.set('sort', sort);
    if (search.trim()) qs.set('search', search.trim());
    if (divisionId) qs.set('divisionId', divisionId);
    if (categoryId) qs.set('categoryId', categoryId);

    apiFetch<DynamicProduct[]>(`/products?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.data || []);
        setTotalPages(res.pagination?.totalPages || 1);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, sort, search, divisionId, categoryId]);

  return (
    <PublicPageShell>
      {/* Header */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            <Package className="h-4 w-4" />
            <span>B2B Export Portfolio</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Product &amp; Manufacturing Catalog
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Explore certified apparel programs, cold-chain frozen seafood, biological crop inputs,
            and ZDHC-aligned textile and leather auxiliaries available for corporate sourcing.
          </p>

          {/* Search & Filter Toolbar */}
          <div className="mt-8 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 sm:grid-cols-2 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search products, fiber specs, certifications..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                aria-label="Filter by division"
                value={divisionId}
                onChange={(e) => {
                  setDivisionId(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
              >
                <option value="">All Divisions</option>
                {divisions
                  .filter((d) => d._id && d._id.length >= 12)
                  .map((div) => (
                    <option key={div._id} value={div._id}>
                      {div.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                aria-label="Filter by category"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-sky-600 focus:outline-none focus:ring-1 focus:ring-sky-600"
              >
                <option value="order">Featured Order</option>
                <option value="newest">Newest Added</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 py-14">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-12 text-center">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                No Matching Products Found
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Clear active search filters or contact our group sourcing desk for bespoke OEM
                specifications.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setDivisionId('');
                    setCategoryId('');
                    setPage(1);
                  }}
                  className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Reset Filters
                </button>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-sky-700 dark:bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 dark:hover:bg-sky-500"
                >
                  Request Custom Sourcing
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <Link
                    key={product._id}
                    href={`/products/${product.slug}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-colors hover:border-sky-600/60 dark:hover:border-sky-500/60"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <Image
                        src={product.thumbnail || '/images/division-textiles.jpg'}
                        alt={product.name}
                        fill
                        referrerPolicy="no-referrer"
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                          {product.divisionId?.shortTitle || 'Export Manufacturing'}
                          {product.categoryId?.name ? ` · ${product.categoryId.name}` : ''}
                        </p>
                        <h2 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400">
                          {product.name}
                        </h2>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3">
                          {product.shortDescription}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-4 text-xs font-semibold text-sky-700 dark:text-sky-400">
                        <span>View Technical Specs</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 disabled:opacity-50 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Previous
                  </button>
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-400 px-3 tabular-nums">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 disabled:opacity-50 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </PublicPageShell>
  );
}

export default function ProductsPageClient() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-slate-950" />}>
      <ProductsCatalogContent />
    </Suspense>
  );
}
