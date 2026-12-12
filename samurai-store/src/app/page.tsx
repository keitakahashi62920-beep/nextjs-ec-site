'use client';

import Image from 'next/image';
import Link from 'next/link';
import {Suspense, useEffect, useState} from "react";
import ProductCard from "@/components/ProductCard";
import {type ProductData} from '@/types/product';
import { useSearchParams } from 'next/navigation';

type Product = Pick<ProductData,'id'| 'name' | 'price' | 'image_url' | 'review_avg' | 'review_count'>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isProduct(value: unknown): value is {
  id: number;
  name: string;
  price: number;
  image_url?: string | null;
} {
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

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}

function HomeContent() {
  const [pickUp, setPickUp] = useState<Product[]>([]);
  const [newArrival, setNewArrival] = useState<Product[]>([]);
  const [hotItems, setHotItems] = useState<Product[]>([]);
  const [productsError, setProductsError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadProducts = async () => {
      try {
        const response = await fetch('/api/products/home', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`商品を取得できませんでした（HTTP ${response.status}）。`);
        }

        const data: unknown = await response.json();
        if (
          !isRecord(data) ||
          !Array.isArray(data.pickUp) ||
          !Array.isArray(data.newArrival) ||
          !Array.isArray(data.hotItems) ||
          !data.pickUp.every(isProduct) ||
          !data.newArrival.every(isProduct) ||
          !data.hotItems.every(isProduct)
        ) {
          throw new Error('商品データの形式が正しくありません。');
        }

        setPickUp(data.pickUp);
        setNewArrival(data.newArrival);
        setHotItems(data.hotItems);
        setProductsError(null);
      } catch (error: unknown) {
        if (controller.signal.aborted) {
          return;
        }

        console.error('ホームの商品取得に失敗しました。', error);
        setProductsError(
          error instanceof Error ? error.message : '商品を取得できませんでした。',
        );
      }
    };

    void loadProducts();

    return () => controller.abort();
  }, []);

  const searchParams = useSearchParams();
  const message =
  searchParams.get('registered') ? '会員登録が完了しました。' :
  searchParams.get('logged-in') ? 'ログインしました。' :
  searchParams.get('logged-out') ? 'ログアウトしました。' :
  searchParams.get('submitted') ? 'お問い合わせを送信しました。ご返信までしばらくお待ちください。' :
  null;

  return (
     <div className="min-h-screen text-black font-(family-name:--font-geist-sans)">
        {message && (
        <div className="bg-green-100 text-black p-3 text-center shadow-md">
          {message}
        </div>
      )}
      <section className="relative w-full h-[60vh] sm:h-[70vh] overflow-hidden">
        <Image
          src="/images/main-visual.svg"
          alt="最新コレクションを発見"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-black p-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 drop-shadow-md">
            最新コレクションを発見
          </h1>
          <p className="text-base sm:text-lg md:text-xl mb-8 drop-shadow-md">
            あなたのスタイルをアップグレードするアイテムを見つけよう
          </p>
          <Link href="/products">
            <button className="px-6 py-3 bg-white text-black font-semibold rounded-full shadow-md hover:bg-gray-200 transition-colors text-sm sm:text-base">
              今すぐ見る
            </button>
          </Link>
        </div>
      </section>
    <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
         <section>
          <h2>
            <span>Pick Up</span>
            <span>|</span>
            <span className="text-base">おすすめ商品</span>
          </h2>
          {productsError && (
            <p className="py-4 text-red-600" role="alert">
              {productsError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            {pickUp
              .slice(0, 3)
              .map(item => (
                <ProductCard
                  key={`pickup-${item.id}`}
                  id={item.id}
                  name={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  rating={item.review_avg}
                  reviewCount={item.review_count}
                  imageSize={400}
                />
              ))}
          </div>
        </section>

        <section>
          <h2>
            <span>New Arrival</span>
            <span className="mx-2 font-light text-black">|</span>
            <span className="text-base">新着商品</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            {newArrival
              .slice(0, 4)
              .map(item => (
                <ProductCard
                  key={`new-${item.id}`}
                  id={item.id}
                  name={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  rating={item.review_avg}
                  reviewCount={item.review_count}
                  showCartButton
                />
              ))}
          </div>
        </section>

        <section>
          <h2>
            <span>Hot Items</span>
             <span className="mx-2 font-light text-black">|</span>
             <span className="text-base">注目商品</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            {hotItems
              .slice(0, 4)
              .map(item => (
                <ProductCard
                  key={`featured-${item.id}`}
                  id={item.id}
                  name={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  rating={item.review_avg}
                  reviewCount={item.review_count}
                  showCartButton
                />
              ))}
          </div>
        </section>
      </main>
          </div>
  );
}