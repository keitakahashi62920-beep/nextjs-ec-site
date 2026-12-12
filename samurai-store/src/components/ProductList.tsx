'use client';

import ProductCard,{type ProductCardProps} from './ProductCard';

interface ProductListProps {
    products: ProductCardProps[];
}

export default function ProductList({products}:ProductListProps) {
    return(
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 bg-white">
            {products.length === 0 ? (
                <p className="text-center col-span-full">商品が見つかりませんでした。</p>
            ) : (
                products.map((product) => (
                    <ProductCard
                        key={product.id}{...product}
                        imageSize={300}
                        showCartButton
                    />
                ))
            )}
        </div>
    );
}