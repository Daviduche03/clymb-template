import type { NavigationSection } from "@/components/shadcn-studio/blocks/hero-section-01/header"
import type { ProductItem } from "@/components/shadcn-studio/blocks/product-list-01/product-list-01"

export type ShoppingCartLine = {
  id: string
  name: string
  category: string
  image: string
  price: number
  quantity: number
  productId?: string
  variantId?: string
  variantTitle?: string
  cartItemId?: string
  sku?: string
  currency?: string
}

export type ShoppingCartLineProps = {
  line?: ShoppingCartLine
  onQuantityChange?: (quantity: number) => void
  onRemove?: () => void
  className?: string
}

export type ProductDetailModel = {
  name: string
  description: string
  category: string
  images: string[]
  sizes: string[]
  currency: string
  unit?: string
  minQuantity?: number
  /** Price shown as the main (sale) price */
  currentPrice: number
  /** Optional list / MSRP price */
  compareAtPrice?: number
  stockMessage?: string
  sizeAvailability?: Record<string, number | null>
}

export type StoreProduct = ProductItem & {
  id?: string
  slug: string
  currency?: string
  unit?: string
  minQuantity?: number
  detail?: Partial<ProductDetailModel>
  variants?: Array<{
    id: string
    title: string
    available: number | null
    inventory?: number | null
    reserved?: number
  }>
}

export type StoreCategory = {
  id: string | number
  title: string
  count?: string
  image?: string
}

export type StorefrontVariants = {
  banner: "none" | "promo-01" | "promo-03"
  header: "header-01" | "header-02" | "header-03" | "header-04"
  hero: "custom" | "hero-section-01" | "hero-section-41" | "hero-editorial" | "hero-lookbook" | "hero-full-bleed"
  categories: "cards" | "list" | "circle" | "split"
  productDetails: "dialog" | "route" | "both"
  cart: "route" | "route-2" | "both"
  search: "panel" | "minimal"
  productPage: "editorial" | "split" | "gallery-sticky-left" | "gallery-sticky-right"
  cartStyle: "cart-01" | "cart-02" | "cart-03"
  footer: "footer-01" | "footer-02" | "footer-03"
}

export type StorefrontSection =
  | { type: "categories"; title?: string; description?: string }
  | { type: "featured-products"; title?: string; description?: string; limit?: number }
  | { type: "merchandising"; title?: string; description?: string }
  | { type: "collection-grid"; title?: string; badge?: string; perPage?: number; variant?: "grid-01" | "grid-02" }

export type StoreTheme = {
  logoUrl?: string
  primaryColor?: string
  accentColor?: string
}

export type StoreBanner = {
  message?: string
  headline?: string
  note?: string
  linkText?: string
  link?: string
}

export type StoreFooterLink = {
  label: string
  href: string
}

export type StoreFooterColumn = {
  title?: string
  note?: string
  links?: StoreFooterLink[]
}

export type StoreFooter = {
  tagline?: string
  columns?: StoreFooterColumn[]
}

export type StorefrontConfig = {
  id: string
  name: string
  currency?: string
  country?: string
  contactEmail?: string
  heroBadge: string
  heroTitle: string
  heroDescription: string
  heroImage: string
  navigation: NavigationSection[]
  categories: StoreCategory[]
  products: StoreProduct[]
  variants: StorefrontVariants
  sections?: StorefrontSection[]
  theme?: StoreTheme
  banner?: StoreBanner
  footer?: StoreFooter
}

export function getDefaultStorefrontSections(config: StorefrontConfig): StorefrontSection[] {
  return config.sections ?? [
    { type: "categories" },
    { type: "featured-products", limit: 3 },
    { type: "merchandising" },
    { type: "collection-grid", title: config.heroTitle, badge: config.name, perPage: 6 },
  ]
}

export function mapNavigationForStore(nav: NavigationSection[]): NavigationSection[] {
  return nav
}

export function productToDetailModel(product: StoreProduct, storeCurrency?: string): ProductDetailModel {
  const unit = product.salePrice ?? product.price
  const sizeAvailability =
    product.variants && product.variants.length > 0
      ? Object.fromEntries(product.variants.map((variant) => [variant.title, variant.available]))
      : undefined
  const hasUntracked =
    product.variants && product.variants.length > 0
      ? product.variants.some((variant) => variant.available === null || variant.available === undefined)
      : product.inventory === null || product.inventory === undefined
  const totalAvailable: number | null = hasUntracked
    ? null
    : product.variants && product.variants.length > 0
      ? product.variants.reduce((sum, variant) => sum + (variant.available ?? 0), 0)
      : (product.inventory ?? null)

  return {
    name: product.name,
    category: product.detail?.category ?? (product.badges.join(" · ") || "Products"),
    description:
      product.detail?.description ??
      (product.badges.length > 0 ? `Includes ${product.badges.join(" · ")}.` : ""),
    images: product.detail?.images ?? [product.image, product.image, product.image, product.image],
    sizes: product.detail?.sizes ?? product.variants?.map((variant) => variant.title) ?? ["Default"],
    currency: storeCurrency ?? product.detail?.currency ?? product.currency ?? "USD",
    unit: product.detail?.unit ?? product.unit,
    minQuantity: product.detail?.minQuantity ?? product.minQuantity,
    currentPrice: product.detail?.currentPrice ?? unit,
    compareAtPrice:
      product.detail?.compareAtPrice ?? (product.salePrice != null ? product.price : undefined),
    stockMessage:
      totalAvailable === null
        ? (product.detail?.stockMessage ?? "In stock")
        : totalAvailable <= 0
          ? "Out of stock"
          : totalAvailable <= 3
            ? `Only ${totalAvailable} left`
            : (product.detail?.stockMessage ?? "In stock"),
    sizeAvailability,
  }
}

export function toCartLine(product: StoreProduct, quantity: number, variantTitle?: string, storeCurrency?: string): ShoppingCartLine {
  const defaultVariantTitle = (product.detail?.sizes ?? [])[0] ?? "Default"
  const selectedTitle = variantTitle || defaultVariantTitle
  const matchingVariant = product.variants?.find((v) => v.title.toLowerCase() === selectedTitle.toLowerCase())
  return {
    id: product.slug,
    productId: product.id,
    name: product.name,
    category: variantTitle
      ? `${product.badges[0] ?? "Products"} · ${variantTitle}`
      : (product.badges[0] ?? "Products"),
    image: product.image,
    price: product.salePrice ?? product.price,
    quantity,
    variantId: matchingVariant?.id ?? (matchingVariant?.title ?? selectedTitle),
    variantTitle,
    currency: storeCurrency ?? product.currency ?? product.detail?.currency ?? "USD",
  }
}

export type { NavigationSection }
