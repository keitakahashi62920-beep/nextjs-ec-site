'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductList from '@/components/ProductList';
import Pagination from '@/components/Pagination';
import type { ProductsPageData } from '@/lib/products';
import type { ProductData } from '@/types/product';

type CatalogResult =
  | { query: string; data: ProductsPageData }
  | { query: string; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isProduct(value: unknown): value is ProductData {
  return (
    isRecord(value) &&
    Number.isSafeInteger(value.id) &&
    typeof value.name === 'string' &&
    typeof value.price === 'number' &&
    (value.image_url === undefined ||
      value.image_url === null ||
      typeof value.image_url === 'string')
  );
}

function isProductsPageData(value: unknown): value is ProductsPageData {
  if (!isRecord(value) || !Array.isArray(value.products) || !isRecord(value.pagination)) {
    return false;
  }

  const { currentPage, perPage, totalItems, totalPages } = value.pagination;
  return (
    value.products.every(isProduct) &&
    Number.isSafeInteger(currentPage) &&
    Number.isSafeInteger(perPage) &&
    Number.isSafeInteger(totalItems) &&
    Number.isSafeInteger(totalPages)
  );
}

export default function ProductCatalog() {
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const [result, setResult] = useState<CatalogResult | null>(null);
  const [retry, setRetry] = useState(0);
  const currentResult = result?.query === query ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    const endpoint = query ? `/api/products?${query}` : '/api/products';

    fetch(endpoint, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`商品を取得できませんでした（HTTP ${response.status}）。`);
        }

        const data: unknown = await response.json();
        if (!isProductsPageData(data)) {
          throw new Error('商品データの形式が正しくありません。');
        }

        setResult({ query, data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        console.error('商品一覧の取得に失敗しました。', error);
        setResult({
          query,
          error: error instanceof Error ? error.message : '商品を取得できませんでした。',
        });
      });

    return () => controller.abort();
  }, [query, retry]);

  if (!currentResult) {
    return <p className="py-10 text-center">商品を読み込んでいます...</p>;
  }

  if ('error' in currentResult) {
    return (
      <div className="py-10 text-center text-red-600" role="alert">
        <p>{currentResult.error}</p>
        <button
          type="button"
          className="mt-2 underline"
          onClick={() => setRetry((count) => count + 1)}
        >
          再読み込み
        </button>
      </div>
    );
  }

  const { products, pagination } = currentResult.data;

  return (
    <>
      <section className="mb-6 flex flex-col items-start justify-between md:flex-row md:items-center">
        <p>
          {pagination.totalItems}件の商品が見つかりました（{pagination.totalPages} ページ中{' '}
          {pagination.currentPage} ページ目を表示）
        </p>
      </section>

      <section className="mb-8">
        <ProductList
          products={products.map((product) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            imageUrl: product.image_url ?? undefined,
          }))}
        />
      </section>

      {pagination.totalPages > 0 && (
        <section className="mb-8">
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
          />
        </section>
      )}
    </>
  );
}
