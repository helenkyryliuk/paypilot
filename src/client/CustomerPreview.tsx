// Live preview of the public payment page the creator's customer will see.
// It updates as the creator fills in the Create Payment form, so they know
// exactly what they are about to share. Styled like the landing page cards.
import type { ReactNode } from "react";
import {
  BadgeDollarSign,
  Download,
  FileDown,
  Flag,
  Link2,
  Lock,
  UserRound,
} from "lucide-react";

interface CustomerPreviewProps {
  productName: string;
  description: string;
  amount: number | string;
  currency: string;
  downloadUrl: string;
  sellerName: string;
}

// Turns "Freelance Pricing Guide" into "freelance-pricing-guide" for the
// example link. The real slug also gets a short random ending on the server.
function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Shows a download URL without "https://", e.g. "example.com/guide.pdf".
function shortUrl(url: string): string {
  return url.trim().replace(/^https?:\/\//, "");
}

export function CustomerPreview({
  productName,
  description,
  amount,
  currency,
  downloadUrl,
  sellerName,
}: CustomerPreviewProps) {
  // The amount field can be "" while the creator is typing.
  const numericAmount = Number(amount) || 0;
  // "en-US" formats NZD as "NZ$29.00", matching the dashboard ("en-NZ" would
  // show a plain "$").
  const formattedAmount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(numericAmount);

  const isDigitalDownload = downloadUrl.trim().length > 0;
  const slug = toSlug(productName) || "your-product";
  const displayName = productName.trim() || "Your product name";

  return (
    <section aria-label="Checkout preview" className="w-full max-w-md">
      <h3 className="text-base font-semibold text-[#0b1220]">
        Checkout Preview
      </h3>
      <p className="mt-1 text-sm text-[#5b6475]">
        This is what your customer will see.
      </p>

      {/* A mock browser window, so it reads as a picture of the customer's
          page rather than something to click. */}
      <div className="mt-4 overflow-hidden rounded-3xl border border-[#e7eaf0] bg-white shadow-[0_24px_60px_-20px_rgb(11_18_32/0.25)]">
        <div className="flex items-center gap-3 border-b border-[#e7eaf0] bg-[#f7f9fb] px-5 py-3">
          <div className="flex shrink-0 gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md bg-white px-3 py-1 text-xs text-[#5b6475] ring-1 ring-[#e7eaf0]">
            <Lock className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">paypilot.app/pay/{slug}</span>
          </div>
        </div>

        <div className="p-6">
          {/* Product icon: a soft brand-gradient circle with a white tile. */}
          <div className="mx-auto grid size-24 place-items-center rounded-full bg-linear-to-br from-[#12a150]/15 to-[#1683d8]/15">
            <div className="relative grid size-14 place-items-center rounded-2xl bg-white text-[#0e9a9a] shadow-sm">
              <FileDown className="size-6" aria-hidden="true" />
              {isDigitalDownload && (
                <span className="absolute -right-2 -bottom-2 grid size-6 place-items-center rounded-full bg-linear-to-br from-[#12a150] to-[#1683d8] text-white ring-2 ring-white">
                  <Download className="size-3.5" aria-hidden="true" />
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 text-center">
            <p className="text-xl font-semibold tracking-tight break-words text-[#0b1220]">
              {displayName}
            </p>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 break-words text-[#5b6475]">
              {description.trim() ||
                "A short description of what your customer gets."}
            </p>
          </div>

          <dl className="mt-6 divide-y divide-[#e7eaf0] rounded-2xl bg-[#f7f9fb] px-4">
            <PreviewRow icon={<BadgeDollarSign />} label="Amount">
              {formattedAmount}
            </PreviewRow>
            <PreviewRow icon={<Flag />} label="Product">
              {displayName}
            </PreviewRow>
            <PreviewRow icon={<Download />} label="Type">
              {isDigitalDownload ? "Digital download" : "Service"}
            </PreviewRow>
            <PreviewRow icon={<UserRound />} label="Seller">
              {sellerName}
            </PreviewRow>
            {isDigitalDownload && (
              <PreviewRow icon={<Link2 />} label="Download">
                <span className="text-[#0e9a9a]">{shortUrl(downloadUrl)}</span>
              </PreviewRow>
            )}
          </dl>

          {/* Shows the button the customer will press. Not clickable here. */}
          <div
            aria-hidden="true"
            className="mt-6 rounded-xl bg-[#0f1b3d] py-3 text-center text-sm font-semibold text-white"
          >
            Pay {formattedAmount}
          </div>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#5b6475]">
            <Lock className="size-3" aria-hidden="true" />
            Secure checkout powered by Stripe
          </p>
        </div>
      </div>
    </section>
  );
}

// One label/value row, with the icon in a small tinted tile like the landing
// page feature icons.
function PreviewRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-lg bg-linear-to-br from-[#12a150]/10 to-[#1683d8]/10 text-[#0e9a9a] [&_svg]:size-4"
      >
        {icon}
      </span>
      <dt className="text-sm text-[#5b6475]">{label}</dt>
      <dd className="ml-auto min-w-0 truncate pl-4 text-right text-sm font-semibold text-[#0b1220]">
        {children}
      </dd>
    </div>
  );
}
