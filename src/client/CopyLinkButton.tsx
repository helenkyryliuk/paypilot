import { useState, type ComponentProps } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

type CopyLinkButtonProps = {
  value: string;
  label?: string;
  variant?: ComponentProps<typeof Button>["variant"];
};

export function CopyLinkButton({
  value,
  label = "Copy link",
  variant = "ghost",
}: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  }

  return (
    <>
      {/* The name stays the same: a button that renames itself while focused
          isn't announced reliably. The status below says it worked. */}
      <Button
        type="button"
        variant={variant}
        size="icon"
        onClick={handleCopy}
        aria-label={label}
      >
        {copied ? <Check className="text-green-600" /> : <Copy />}
      </Button>
      {/* A live region: screen readers read out text that appears in it,
          without moving focus (WCAG 4.1.3). It's always on the page and only
          its text changes, because a region added at the moment of the
          message is often missed. Visually hidden, since the tick shows it. */}
      <span role="status" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
    </>
  );
}
