// Live preview of the public payment page the creator's customer will see.
// It updates as the creator fills in the Create Payment form, so they know
// exactly what they are about to share. Styled like the landing page cards.
import { CalendarCheck, Download, Link2, Lock } from "lucide-react";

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
  // First letter of each word, at most two: "Helen" -> "H", "Helen Kyryliuk" -> "HK".
  const initials = sellerName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase())
    .slice(0, 2)
    .join("");

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#e7eaf0] bg-white p-6 shadow-[0_24px_60px_-20px_rgb(11_18_32/0.25)]">
      <p className="text-xs font-semibold tracking-wider text-[#0e9a9a] uppercase">
        Customer preview
      </p>

      <div className="mt-3 flex items-center gap-2 rounded-full border border-[#e7eaf0] bg-[#f7f9fb] px-3 py-1.5 text-xs text-[#5b6475]">
        <Link2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">paypilot-gamma.vercel.app/pay/{slug}</span>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#12a150] to-[#1683d8] text-sm font-semibold text-white">
          {initials}
        </span>
        <div className="text-sm">
          <p className="font-semibold text-[#0b1220]">{sellerName}</p>
          <p className="text-xs text-[#5b6475]">Selling on PayPilot</p>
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

      <p className="mt-5 flex items-center gap-2 text-sm text-[#5b6475]">
        {isDigitalDownload ? (
          <>
            <Download className="size-4 shrink-0 text-[#0e9a9a]" aria-hidden="true" />
            Instant download after payment
          </>
        ) : (
          <>
            <CalendarCheck className="size-4 shrink-0 text-[#0e9a9a]" aria-hidden="true" />
            The seller will contact you to arrange your session
          </>
        )}
      </p>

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
