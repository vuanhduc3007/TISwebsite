import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { articleNode, breadcrumbNode, faqNode, organizationNode, productNode, serializeJsonLd } from "../src/lib/seo/json-ld.ts";
import { absoluteUrl, idFromSlug, metaDescription, productPath, projectPath, slugify } from "../src/lib/seo/urls.ts";
import { coverFirst, illustrationCaption, projectPhoto, resolveProjectImages, toProjectImageUrl } from "../src/lib/project-image.ts";
import { publicSpecSource } from "../src/lib/spec-source.ts";

test("product and project addresses are readable, stable and end with the id", () => {
  assert.equal(slugify("Tấm pin Đ/mặt trời | 1 pha"), "tam-pin-d-mat-troi-1-pha");
  const path = productPath({ id: 40, slug: "san-pham-40", title: "Inverter hòa lưới Hypontech HPS-6500 | 1 pha | 2 MPPT" });
  assert.equal(path, "/products/inverter-hoa-luoi-hypontech-hps-6500-1-pha-2-mppt-40");
  assert.equal(idFromSlug(path.split("/").at(-1)), 40);
  // The placeholder address used before the redesign must keep resolving.
  assert.equal(idFromSlug("san-pham-40"), 40);
  assert.equal(idFromSlug("gioi-thieu"), null);
  assert.equal(productPath({ id: 7, slug: "ten-tu-dat", title: "Khác" }), "/products/ten-tu-dat");
  const long = projectPath({ id: 7, name: "Điện mặt trời mái nhà ".repeat(8), client: "Chợ" });
  assert.ok(long.length < 100 && long.endsWith("-7") && !long.includes("--"));
});

test("descriptions stay within the search snippet and are not cut inside a word", () => {
  const text = metaDescription("khảo sát thiết kế ".repeat(30));
  assert.ok(text.length <= 158);
  assert.match(text, /(khảo|sát|thiết|kế)…$/);
  assert.equal(metaDescription("  Ngắn\n gọn. "), "Ngắn gọn.");
});

const company = {
  name: "Công ty TIS", legalNameVN: "Công ty\u00a0TIS", established: "11/07/2013", taxCode: "0106229287",
  hotline: "0988 761 315", email: "a@example.com",
  hq: { address: "Số 22, phường Long Biên, Hà Nội" }, office: { label: "Văn phòng", address: "Số 6, phường Phúc Lợi, Hà Nội" }
};

test("structured data uses absolute addresses and cannot close its script element", () => {
  const nodes = [
    organizationNode(company, absoluteUrl),
    breadcrumbNode([{ label: "Trang chủ", path: "/" }, { label: "Sản phẩm", path: "/products" }], absoluteUrl),
    faqNode([{ question: "A </script><script>alert(1)</script>?", answer: "B" }])
  ];
  const json = serializeJsonLd(nodes);
  assert.ok(!json.includes("<"));
  const parsed = JSON.parse(json);
  assert.equal(parsed["@context"], "https://schema.org");
  assert.equal(parsed["@graph"][0].telephone, "+84988761315");
  assert.equal(parsed["@graph"][0].foundingDate, "2013-07-11");
  assert.equal(parsed["@graph"][0].address.addressRegion, "Hà Nội");
  assert.equal(parsed["@graph"][2].mainEntity[0].name, "A </script><script>alert(1)</script>?");
  assert.ok(JSON.stringify(parsed["@graph"][1]).includes("https://tissolar.vn/products"));
});

test("a product only carries an offer when its price is public", () => {
  const base = { title: "Inverter", path: "/products/a-1", image: "/a.png", brand: "Deye", categoryName: "Inverter", description: "Mô tả", specifications: [{ label: "Số MPPT", value: "2" }] };
  const priced = JSON.stringify(productNode({ ...base, priceAmount: 12000000 }, absoluteUrl));
  const hidden = JSON.stringify(productNode({ ...base, priceAmount: null }, absoluteUrl));
  assert.match(priced, /"price":12000000/);
  assert.match(priced, /"VND"/);
  assert.ok(!/"price"|Offer/.test(hidden));
  assert.ok(!/aggregateRating|"review"/.test(priced + hidden));
});

test("articles carry a date only when one is known", () => {
  const base = { title: "A", description: "B", path: "/news/a" };
  assert.ok(!("datePublished" in articleNode(base, absoluteUrl)) && !("dateModified" in articleNode(base, absoluteUrl)));
  assert.equal(articleNode({ ...base, published: "2025-04-01" }, absoluteUrl).datePublished, "2025-04-01");
});

test("unsuitable pictures are replaced, labelled as illustrations and kept out of structured data", () => {
  const camera = toProjectImageUrl("/images/projects/cam_an_ninh/1.jpg");
  const network = toProjectImageUrl("mang_am_thanh/1.jpg");
  assert.notEqual(camera, network);
  for (const url of [camera, network]) {
    assert.ok(existsSync(new URL(`../public${url}`, import.meta.url)));
    assert.match(illustrationCaption(url), /^Ảnh minh họa/);
    assert.equal(projectPhoto([{ id: 1, url, alt: "" }]), undefined);
  }
  assert.match(resolveProjectImages([], "me")[0].caption, /^Ảnh minh họa/);
  assert.equal(toProjectImageUrl("nga_tu_dau/1.jpg"), "/images/projects/nga_tu_dau/1.jpg");
  assert.equal(toProjectImageUrl("../secret"), null);
  assert.equal(toProjectImageUrl("javascript:alert(1)"), null);
  assert.deepEqual(coverFirst([{ url: "/images/projects/cho_kim_tan/1.jpg" }, { url: "/b.jpg" }]).map((item) => item.url), ["/b.jpg", "/images/projects/cho_kim_tan/1.jpg"]);
});

test("visitors are only linked to a manufacturer's own datasheet", () => {
  assert.equal(publicSpecSource("https://www.deyeinverter.com/a.pdf"), "https://www.deyeinverter.com/a.pdf");
  assert.equal(publicSpecSource("https://vn.growatt.com/x"), "https://vn.growatt.com/x");
  assert.equal(publicSpecSource("https://dealer.example/deyeinverter.com.pdf"), null);
  assert.equal(publicSpecSource("https://evil-growatt.com/x"), null);
  assert.equal(publicSpecSource("http://www.dyness.com/a.pdf"), null);
  assert.equal(publicSpecSource(null), null);
});
