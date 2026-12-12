import { NextResponse } from 'next/server';
import { products } from '@/lib/products';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isSafeInteger(productId) || productId <= 0) {
    return NextResponse.json(
      { message: '商品IDが正しくありません。' },
      { status: 400 },
    );
  }

  const product = products.find((item) => item.id === productId);

  if (!product) {
    return NextResponse.json(
      { message: '商品が見つかりませんでした。' },
      { status: 404 },
    );
  }

  return NextResponse.json(product);
}