'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export interface ProductCardProps {
    id: number;
    name:string;
    price:number;

    imageUrl?:string;
    imageSize?:300 | 400;

    rating?:number;
    reviewCount?:number;

    showCartButton?:boolean;
    className?:string;
}

export default function ProductCard({
    id,
    name,
    price,
    imageUrl,
    imageSize = 300,
    rating,
    reviewCount,
    showCartButton = false,
    className = '',
}: ProductCardProps) {
    const sourceImageUrl = imageUrl
        ? imageUrl.startsWith('/')
            ? imageUrl
            : `/uploads/${imageUrl}`
        : '/images/no-image.svg';
    const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
    const fileImageUrl = failedImageUrl === sourceImageUrl
        ? '/images/no-image.svg'
        : sourceImageUrl;

    return (
    <div className={`
      flex flex-col bg-white text-gray-900 max-w-sm w-full p-2
      ${className}
    `}>
      <Link href={`/products/${id}`} className="block w-full bg-white">
        <Image
          src={fileImageUrl}
          alt={name||'商品画像'}
          width={imageSize}
          height={imageSize}
          className="w-full bg-white object-contain aspect-square"
          onError={() => {
            if (sourceImageUrl !== '/images/no-image.svg') {
              setFailedImageUrl(sourceImageUrl);
            }
          }}
        />
      </Link>
      <div className="flex flex-col">
      <h3 className="text-sm font-semibold leading-tight mb-1 text-gray-900">{name}</h3>
      {rating !== undefined && reviewCount !== undefined && (
        <p>☆☆☆☆☆（{reviewCount}件）</p>
      )}
         <div className="flex justify-between items-center w-full mt-2"></div>
       <p className="text-lg font-bold text-gray-900">¥{price.toLocaleString()}</p>
       {showCartButton && <button className="
                border border-indigo-500 hover:bg-indigo-400
                text-indigo-500 hover:text-white
                py-2 px-4 rounded-sm">カートへ</button>}
        </div>
      </div>
  )
}
