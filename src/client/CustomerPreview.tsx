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
    <section
      aria-label="Checkout preview"
      className="w-full max-w-md rounded-3xl border border-[#e7eaf0] bg-white p-6 shadow-[0_24px_60px_-20px_rgb(11_18_32/0.25)]"
    >
      <h3 className="text-base font-semibold text-[#0b1220]">
        Checkout Preview
      </h3>
      <p className="mt-1 text-sm text-[#5b6475]">
        This is what your customer will see.
      </p>

      {/* A mock browser window, so it reads as a picture of the customer's
          page rather than something to click. */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-[#e7eaf0]">
        <div className="flex items-center gap-3 border-b border-[#e7eaf0] bg-[#f7f9fb] px-4 py-2.5">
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

        <div className="p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#12a150] to-[#1683d8] text-sm font-semibold text-white">
              {sellerInitials}
            </span>
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-[#0b1220]">{sellerName}</p>
              <p className="truncate text-xs text-[#5b6475]">
                Selling on PayPilot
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
              {description.trim() ||
                "A short description of what your customer gets."}
            </p>
            <p className="mt-4 text-3xl font-bold tracking-tight text-[#0b1220]">
              {formattedAmount}
            </p>
          </div>

          {isDigitalDownload && (
            <p className="mt-5 flex items-center gap-2 text-sm text-[#5b6475]">
              <Download
                className="size-4 shrink-0 text-[#0e9a9a]"
                aria-hidden="true"
              />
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
      </div>
    </section>
  );
}
