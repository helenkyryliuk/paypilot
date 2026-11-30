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
    <Button
      type="button"
      variant={variant}
      size="icon"
      onClick={handleCopy}
      aria-label={copied ? "Copied" : label}
    >
      {copied ? <Check className="text-green-600" /> : <Copy />}
    </Button>
  );
}
