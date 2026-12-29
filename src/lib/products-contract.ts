export type ProductCategory = {
  id: number;
  name: string;
  slug: string;
};

/** Everything a product card needs. This is what the catalogue sends to the browser. */
export type ProductSummary = {
  id: number;
  /** Canonical public address, e.g. "/products/tam-pin-longi-himo-x10-1". */
  path: string;
  title: string;
  image: string;
  imageAlt: string;
  category: ProductCategory;
  /** Null when the brand is not known; never a placeholder. */
  brand: string | null;
  price: string;
};

export type ProductSpecification = { label: string; value: string };

export type Product = ProductSummary & {
  /** Set only when the page may show this price publicly. */
  priceAmount: number | null;
  /** Description and specifications are filled only after a datasheet check. */
  verified: boolean;
  description: string[];
  specifications: ProductSpecification[];
  sourceUrl: string | null;
  updatedAt: string | null;
};
