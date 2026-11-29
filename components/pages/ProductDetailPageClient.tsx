'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Building2, FileDown } from 'lucide-react';
import PublicPageShell from '@/components/PublicPageShell';
import { apiFetch } from '@/lib/api-client';
import type { DynamicProduct } from '@/lib/public-data';
import { trackEvent } from '@/lib/tracking';

export default function ProductDetailPageClient() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';

  const [product, setProduct] = useState<DynamicProduct | null>(null);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    apiFetch<DynamicProduct>(`/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!active) return;
        if (res.data) {
          setProduct(res.data);
          setActiveImage(res.data.images?.[0]?.url || res.data.thumbnail || '/images/division-textiles.jpg');
          trackEvent('product_view', {
            product_name: res.data.name,
            product_slug: slug,
            division: res.data.divisionId?.name || '',
          });
        }
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const galleryImages = product
    ? [
        ...(product.thumbnail ? [{ url: product.thumbnail, alt: product.name }] : []),
        ...(product.images || []).filter((i) => i.url !== product.thumbnail),
      ]
    : [];

  return (
    <PublicPageShell>
      {loading ? (
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900" />
        </div>
      ) : !product ? (
        <div className="mx-auto max-w-[1200px] px-4 py-24 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Product Not Found</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This product listing is unavailable or no longer published.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 dark:bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:hover:bg-sky-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Product Catalog</span>
          </Link>
        </div>
      ) : (
        <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Product Catalog</span>
            </Link>

            <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left Gallery */}
              <div className="lg:col-span-6 space-y-3">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                  <Image
                    src={activeImage || product.thumbnail || '/images/division-textiles.jpg'}
                    alt={product.name}
                    fill
                    priority
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                {galleryImages.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={img.url + idx}
                        type="button"
                        onClick={() => setActiveImage(img.url)}
                        className={`relative h-16 w-20 overflow-hidden rounded-lg border transition-colors ${
                          activeImage === img.url
                            ? 'border-sky-700 dark:border-sky-400 ring-2 ring-sky-600/30'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        <Image
                          src={img.url}
                          alt={img.alt || product.name}
                          fill
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Details & Quote CTA (B2B Specification Model - No Cart) */}
              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {product.divisionId && (
                    <Link
                      href={`/divisions/${product.divisionId.slug}`}
                      className="font-semibold text-sky-700 dark:text-sky-400 hover:underline"
                    >
                      {product.divisionId.name}
                    </Link>
                  )}
                  {product.categoryId && (
                    <>
                      <span>·</span>
                      <span>{product.categoryId.name}</span>
                    </>
                  )}
                </div>

                <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  {product.name}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {product.shortDescription}
                </p>

                {product.subsidiaryId && (
                  <div className="mt-5 flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-xs">
                    <Building2 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    <span className="text-slate-600 dark:text-slate-400">Manufactured by:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {product.subsidiaryId.name}
                    </span>
                  </div>
                )}

                <div className="mt-5 border-t border-slate-200 dark:border-slate-800 pt-5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Manufacturing Description
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {product.description}
                  </p>
                </div>

                {/* Technical Specs Table */}
                {product.technicalSpecs && product.technicalSpecs.length > 0 && (
                  <div className="mt-6">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Technical Specifications
                    </h2>
                    <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs">
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {product.technicalSpecs.map((spec) => (
                            <tr key={spec.key} className="bg-white dark:bg-slate-950">
                              <th className="w-2/5 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                                {spec.key}
                              </th>
                              <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">{spec.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {product.tags && product.tags.length > 0 && (
                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    Tags: {product.tags.join(' · ')}
                  </p>
                )}

                {/* B2B Inquiry & Brochure Actions */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/contact?division=${encodeURIComponent(
                      product.divisionId?.name || ''
                    )}&product=${encodeURIComponent(product.name)}`}
                    onClick={() =>
                      trackEvent('cta_click', { label: 'Request Product Quote', product: product.name })
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-700 dark:bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 dark:hover:bg-sky-500 whitespace-nowrap shrink-0"
                  >
                    <span>Request Product Quote / RFx</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {product.brochureUrl && (
                    <a
                      href={product.brochureUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent('brochure_download', { product_name: product.name })
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <FileDown className="h-4 w-4" />
                      <span>Download PDF Brochure</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </PublicPageShell>
  );
}
