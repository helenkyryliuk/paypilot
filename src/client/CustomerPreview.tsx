// Live preview of the public payment page the creator's customer will see.
// It updates as the creator fills in the Create Payment form, so they know
// exactly what they are about to share. Styled like the landing page cards.
import { Download, Lock } from "lucide-react";

interface CustomerPreviewProps {
  productName: string;
  description: string;
  amount: number | string;
  currency: string;
  downloadUrl: string;
  sellerName: string;
  sellerInitials: string;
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

export function CustomerPreview({
  productName,
  description,
  amount,
  currency,
  downloadUrl,
  sellerName,
  sellerInitials,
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

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#e7eaf0] bg-white p-6 shadow-[0_24px_60px_-20px_rgb(11_18_32/0.25)]">
      <p className="text-xs font-semibold tracking-wider text-[#0e9a9a] uppercase">
        Customer preview
      </p>

      {/* Seller row, as on the landing page: who is selling and the link
          the creator will share. */}
      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#12a150] to-[#1683d8] text-sm font-semibold text-white">
          {sellerInitials}
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-[#0b1220]">{sellerName}</p>
          <p className="truncate text-xs text-[#5b6475]">
            paypilot.app/pay/{slug}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-[#f7f9fb] p-5">
        <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-[#5b6475] ring-1 ring-[#e7eaf0]">
          {isDigitalDownload ? "Digital download" : "Service"}
        </span>
        <p className="mt-3 font-semibold break-words text-[#0b1220]">
          {productName.trim() || "Your product name"}
        </p>
        <p className="mt-1 text-sm break-words text-[#5b6475]">
          {description.trim() || "A short description of what your customer gets."}
        </p>
        <p className="mt-4 text-3xl font-bold tracking-tight text-[#0b1220]">
          {formattedAmount}
        </p>
      </div>

      {isDigitalDownload && (
        <p className="mt-5 flex items-center gap-2 text-sm text-[#5b6475]">
          <Download className="size-4 shrink-0 text-[#0e9a9a]" aria-hidden="true" />
          Instant download after payment
        </p>
      )}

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
  );
}
