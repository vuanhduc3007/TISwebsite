import { PageSections } from "@/components/page-sections/page-sections";
import { ProductCatalog } from "@/components/product-catalog";
import { ProductCatalogState } from "@/components/product-catalog-state";
import { getPageLayout } from "@/lib/page-builder/repository";
import { getCatalog } from "@/lib/product-catalog-data";
import { getProductRepositoryErrorMessage } from "@/lib/products-repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("products");
export const dynamic = "force-dynamic";

async function loadCatalog() {
  try {
    return { catalog: await getCatalog(), error: null };
  } catch (error) {
    return { catalog: null, error: getProductRepositoryErrorMessage(error) };
  }
}

export default async function ProductsPage() {
  const [document, { catalog, error }] = await Promise.all([getPageLayout("products"), loadCatalog()]);
  return (
    <PageSections
      page="products"
      document={document}
      slots={{
        productCatalog: (section) => !catalog ? (
          <ProductCatalogState title="Chưa hiển thị được sản phẩm" message={error ?? ""} />
        ) : catalog.products.length === 0 ? (
          <ProductCatalogState title="Danh mục đang được cập nhật" message="Gửi mã thiết bị bạn cần, TIS sẽ kiểm tra nguồn hàng và báo giá." />
        ) : (
          <ProductCatalog
            products={catalog.products}
            categories={section.data.showCategoryNav === true ? catalog.links : []}
            layout={section.variant === "large" ? "large" : "comfortable"}
          />
        )
      }}
    />
  );
}
