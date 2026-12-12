import { Suspense } from 'react';
import ProductList from '@/components/ProductList';
import { type ProductCardProps } from '@/components/ProductCard';
import Pagination from '@/components/Pagination';
import Sort from '@/app/products/Sort';
import {
  DEFAULT_PRODUCTS_PER_PAGE,
  getProductsPage,
  MAX_PRODUCTS_PER_PAGE,
  parsePositiveInteger,
} from '@/lib/products';
import type { ProductSort } from '@/lib/products';

// 商品一覧ページ
export default function ProductsPage(props: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<p className="py-10 text-center">商品を読み込んでいます...</p>}>
      <ProductsContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ProductsContent({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // searchParamsは非同期で取得されるためawaitが必要
  const sp = await searchParams;

  // URLのクエリパラメータから必要なデータを取得
  const page = parsePositiveInteger(
    typeof sp?.page === 'string' ? sp.page : null,
    1,
    1000,
  );
  const perPage = parsePositiveInteger(
    typeof sp?.perPage === 'string' ? sp.perPage : null,
    DEFAULT_PRODUCTS_PER_PAGE,
    MAX_PRODUCTS_PER_PAGE,
  );
  const sort: ProductSort = sp?.sort === 'priceAsc' ? 'priceAsc' : 'new';
  const keyword = typeof sp?.keyword === 'string' ? sp.keyword.trim() : '';

  let productsPageData;
  try {
    productsPageData = await getProductsPage(page, perPage, sort, keyword);
  } catch (error) {
    console.error('商品データの取得に失敗しました。', error);
    return (
      <p className="py-10 text-center text-lg text-gray-500" role="alert">
        商品データの取得に失敗しました。
      </p>
    );
  }

  // 商品カードの形式に変換
  const products: ProductCardProps[] = productsPageData.products.map((row) => ({
    id: row.id,
    name: row.name,
    price: row.price,
    imageUrl: row.image_url ?? undefined
  }));

  return (
    <main className="min-h-screen bg-white p-8 text-gray-900">
      <h1>商品一覧</h1>
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <p className="text-lg mt-4">
          {keyword && (
            <>
              「<span className="text-blue-600 font-semibold">{keyword}</span>」の検索結果：
            </>
          )}
          {productsPageData.pagination.totalItems}件の商品が見つかりました（&nbsp;
          {productsPageData.pagination.totalPages}&nbsp;ページ中&nbsp;
          {productsPageData.pagination.currentPage}&nbsp;ページ目を表示）
        </p>
        <Sort sort={sort} perPage={perPage} keyword={keyword} />
      </section>

      <section className="mb-8">
        <ProductList products={products} />
      </section>

      <section className="mb-8">
        {productsPageData.pagination.totalPages > 0 && 
        <Pagination
          currentPage={productsPageData.pagination.currentPage}
          totalPages={productsPageData.pagination.totalPages}
        />}
      </section>
    </main>
  );
}