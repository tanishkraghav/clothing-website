export interface Product {
  id: string;
  name: string;
  category: 'OUTERWEAR' | 'BOTTOMS' | 'ESSENTIALS' | 'LAYERING' | 'ACCESSORIES' | 'CUSTOM';
  price: number;
  image: string;
  alt: string;
  description: string;
  techSpecs: string[];
  tag?: string;
  limitedEdition?: boolean;
  soldOut?: boolean;
  interactiveModel: 'parka' | 'pant' | 'tee' | 'vest' | 'hoodie' | 'sculpture';
  polyCount: string;
  lod: string;
  weight: string;
  releaseYear: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
}

export type Size = 'S' | 'M' | 'L' | 'XL' | 'OS';

export type FilterCategory = 'ALL' | 'OUTERWEAR' | 'BOTTOMS' | 'ESSENTIALS' | 'LAYERING' | 'ACCESSORIES';

export type SortOption = 'DEFAULT' | 'PRICE_ASC' | 'PRICE_DESC';
