import { executeQuery } from '@/lib/db';
import type { ProductData } from '@/types/product';

export const DEFAULT_PRODUCTS_PER_PAGE = 16;
export const MAX_PRODUCTS_PER_PAGE = 100;

export type ProductSort = 'new' | 'priceAsc';
type ProductSummary = Omit<ProductData, 'description'>;

export type ProductsPageData = {
  products: ProductSummary[];
  pagination: {
    currentPage: number;
    perPage: number;
    totalItems: number;
    totalPages: number;
  };
};

export function parsePositiveInteger(
  value: string | null | undefined,
  fallback: number,
  maximum = Number.MAX_SAFE_INTEGER,
) {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0
    ? Math.min(parsed, maximum)
    : fallback;
}

export async function getProductsPage(
  requestedPage: number,
  perPage: number,
  sort: ProductSort = 'new',
  keyword = '',
): Promise<ProductsPageData> {
  const normalizedKeyword = keyword.trim();
  const where = normalizedKeyword
    ? 'WHERE (name LIKE ? OR description LIKE ?)'
    : '';
  const whereParams = normalizedKeyword
    ? [`%${normalizedKeyword}%`, `%${normalizedKeyword}%`]
    : [];

  const [countRow] = await executeQuery<{ count: number | string }>(
    `SELECT COUNT(*) AS count
     FROM products
     ${where};`,
    whereParams,
  );
  const totalItems = Number(countRow?.count ?? 0);

  if (!Number.isSafeInteger(totalItems) || totalItems < 0) {
    throw new Error('商品件数を正しく取得できませんでした。');
  }

  const totalPages = Math.ceil(totalItems / perPage);
  const currentPage = totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);
  const rows =
    totalPages === 0
      ? []
      : await executeQuery<ProductData>(
          `SELECT *
           FROM products
           ${where}
           ORDER BY ${
             sort === 'priceAsc'
               ? 'price ASC, id ASC'
               : 'created_at DESC, id DESC'
           }
           LIMIT ?
           OFFSET ?;`,
          [...whereParams, perPage, (currentPage - 1) * perPage],
        );
  const products = rows.map(
    ({ id, name, price: rawPrice, stock, image_url, review_avg, review_count, updated_at }) => {
      const price = Number(rawPrice);
      if (!Number.isFinite(price)) {
        throw new Error('商品価格を正しく取得できませんでした。');
      }

      return { id, name, price, stock, image_url, review_avg, review_count, updated_at };
    },
  );

  return {
    products,
    pagination: {
      currentPage,
      perPage,
      totalItems,
      totalPages,
    },
  };
}
