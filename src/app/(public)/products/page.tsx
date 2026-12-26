import type { Metadata } from "next";
import { PageSections } from "@/components/page-sections/page-sections";
import { ProductCatalog } from "@/components/product-catalog";
import { ProductCatalogState } from "@/components/product-catalog-state";
import { getPageLayout } from "@/lib/page-builder/repository";
import { getProductRepositoryErrorMessage, getProducts } from "@/lib/products-repository";
import type { Product } from "@/lib/products-contract";

export const metadata: Metadata = {
  title: "Sản phẩm"
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ProductsPage() {
  let products: Product[] = [];
  let errorMessage: string | null = null;

  try {
    products = await getProducts();
  } catch (error) {
    errorMessage = getProductRepositoryErrorMessage(error);
  }

  return (
    <PageSections
      document={await getPageLayout("products")}
      slots={{
        productCatalog: (section) => errorMessage ? (
          <ProductCatalogState variant="error" message={errorMessage} />
        ) : products.length === 0 ? (
          <ProductCatalogState variant="empty" message="Hiện chưa có sản phẩm nào trong cơ sở dữ liệu." />
        ) : (
          <ProductCatalog
            products={products}
            layout={section.variant === "large" ? "large" : "comfortable"}
            showCategoryNav={section.data.showCategoryNav === true}
          />
        )
      }}
    />
  );
}
