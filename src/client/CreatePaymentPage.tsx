import { Controller, useForm } from "react-hook-form";
import { useLocation } from "react-router";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FieldSet } from "@/components/ui/field";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar.tsx";
import { CopyLinkButton } from "./CopyLinkButton.tsx";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Rocket, Link, ExternalLink, Lock } from "lucide-react";
import { createPaymentLink } from "../api/paymentLinks.api.ts";
import ReactCountryFlag from "react-country-flag";
import { ButtonGroup } from "@/components/ui/button-group";
import { buttonVariants } from "@/components/ui/button";
import { CreatePaymentBanner } from "./CreatePaymentBanner.tsx";
import { CustomerPreview } from "./CustomerPreview.tsx";
import "./CreatePaymentPage.css";

const formSchema = z.object({
  productName: z
    .string()
    .min(5, "Product name must be at least 5 characters.")
    .max(32, "Product name must be at most 32 characters."),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters.")
    .max(100, "Description must be at most 100 characters."),
  downloadUrl: z
    .string()
    .min(5, "Download URL must be at least 5 characters.")
    .max(32, "Download URL must be at most 32 characters."),
  amount: z.number().min(1, "Amount must be more than 0."),
  currency: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

export function CreatePaymentPage() {
  const [slug, setSlug] = useState<string>();
  const location = useLocation();

  const {
    handleSubmit,
    control,
    formState: { isSubmitting, isSubmitSuccessful },
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productName: "",
      description: "",
      downloadUrl: "",
      amount: 0,
      currency: "nzd",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    console.log(data);
    const response = await createPaymentLink({
      productName: data.productName,
      description: data.description,
      amount: Math.round(data.amount * 100),
      currency: data.currency,
      downloadUrl: data.downloadUrl,
    });
    setSlug(response.slug);
  };

  const pnCreateAnotherPaymentLink = () => {
    setSlug("");
  };

  const watchAllFields = watch();
  return (
    <SidebarProvider>
      <AppSidebar pathname={location.pathname} />
      <SidebarInset>
        <main>
          <h2 className="create-payment-header">
            Create Product <Rocket className="online-payment-rocket-icon" />
          </h2>

          <div className="create-payment-description">
            Create a product and share its link to start getting paid.
          </div>

          {/* Stacked (form, then preview) below 1024px, side by side from
              there. Side by side needs about 1000px for the sidebar and both
              columns, so on phones and tablets it scrolled sideways (WCAG
              1.4.10). */}
          <div className="flex w-full flex-col gap-4 lg:flex-row lg:items-start">
            {isSubmitSuccessful && slug ? (
              // Same card style as the form (see the Card below), so both states
              // of the page look the same.
              <div className="cp-form m-7 mt-5 mb-9 rounded-3xl lg:w-full border border-[#e7eaf0] bg-white p-6 shadow-[0_24px_60px_-20px_rgb(11_18_32/0.25)] sm:max-w-md">
                <div className="flex items-start gap-3 mb-6">
                  <div className="flex">
                    <div className="icon-circle-wrapper">
                      <Link className="online-payment-link-icon" />
                    </div>
                    <div className="">
                      <h2 className="text-lg font-bold text-gray-900 leading-tight">
                        Payment link created!
                      </h2>
                      <p className="text-gray-500 text-sm mt-0.5 leading-normal">
                        Share this link with your customer to collect payment.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-5">
                  <label
                    htmlFor="checkout-url"
                    className="mb-2 block text-xs font-medium text-[#0b1220]"
                  >
                    Checkout URL
                  </label>
                  <ButtonGroup className="w-full">
                    <Input
                      id="checkout-url"
                      value={`${window.location.origin}/pay/${slug}`}
                      readOnly
                    />
                    <CopyLinkButton
                      value={`${window.location.origin}/pay/${slug}`}
                      label="Copy checkout URL"
                      variant="outline"
                    />
                  </ButtonGroup>
                </div>
                {/* Main action (navy): see the page the customer will pay on. */}
                <a
                  href={`/pay/${slug}`}
                  // cn() merges the classes so these override the button's
                  // defaults (purple, rounded-lg, h-8). The default variant
                  // gives links their own hover ([a]:hover:), so we override
                  // that one too.
                  className={cn(
                    buttonVariants(),
                    "h-auto w-full rounded-xl bg-[#0f1b3d] py-3 font-semibold text-white [a]:hover:bg-[#1b2a55]",
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open Checkout <ExternalLink />
                </a>
                {/* Second action: the app's soft purple (the same pair as the
                    link icon above), so it reads as less important than navy. */}
                <Button
                  variant="secondary"
                  className="mt-3 h-auto w-full rounded-xl py-3 font-semibold text-primary hover:bg-primary/15"
                  onClick={pnCreateAnotherPaymentLink}
                >
                  Create another payment link
                </Button>
              </div>
            ) : (
              <Card className="cp-form m-7 mt-5 mb-9 rounded-3xl lg:w-full border border-[#e7eaf0] ring-0 shadow-[0_24px_60px_-20px_rgb(11_18_32/0.25)] sm:max-w-md">
                <CardHeader>
                  <CardTitle>Payment Details</CardTitle>
                  <CardDescription>
                    Enter the payment information and configure your link.
                  </CardDescription>
                </CardHeader>
                {/* <CopyLinkInput /> */}
                <CardContent>
                  <form id="form-rhf-demo" onSubmit={handleSubmit(onSubmit)}>
                    <FieldGroup>
                      <FieldSet>
                        <FieldGroup>
                          <div className="grid grid-cols-2 gap-4">
                            <Controller
                              name="amount"
                              control={control}
                              render={({ field, fieldState }) => (
                                <Field
                                  data-invalid={fieldState.invalid}
                                  className="flex-3"
                                >
                                  {/* Each label's htmlFor matches its own
                                      field's id, so screen readers announce
                                      the right name and clicking the label
                                      focuses the right field. */}
                                  <FieldLabel htmlFor="product-amount">
                                    Amount
                                  </FieldLabel>
                                  <InputGroup>
                                    <InputGroupAddon>
                                      <InputGroupText>$</InputGroupText>
                                    </InputGroupAddon>
                                    <InputGroupInput
                                      {...field}
                                      id="product-amount"
                                      type="number"
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        // Keep it as a number if valid, or null/empty string if blank
                                        field.onChange(
                                          val === "" ? "" : Number(val),
                                        );
                                      }}
                                      aria-invalid={fieldState.invalid}
                                      placeholder="0.00"
                                      // autoComplete="off"
                                    />
                                  </InputGroup>

                                  {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                  )}
                                </Field>
                              )}
                            />

                            <Controller
                              name="currency"
                              control={control}
                              render={({ field }) => (
                                <Field className="flex-1">
                                  <FieldLabel htmlFor="product-currency">
                                    Currency
                                  </FieldLabel>
                                  <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                  >
                                    <SelectTrigger
                                      id="product-currency"
                                      className="w-[200px] gap-2"
                                    >
                                      <SelectValue placeholder="Select currency">
                                        <div className="flex items-center gap-2">
                                          {/* Decorative: "NZD" next to it
                                              says the same, so alt="" keeps
                                              screen readers from reading
                                              the image's address. */}
                                          <ReactCountryFlag
                                            countryCode="NZ"
                                            svg
                                            alt=""
                                            style={{
                                              width: "1.5em",
                                              height: "1.5em",
                                            }}
                                          />

                                          <span>NZD</span>
                                        </div>
                                      </SelectValue>
                                    </SelectTrigger>

                                    <SelectContent>
                                      <SelectItem value="nzd">
                                        NZD New Zealand Dollar
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </Field>
                              )}
                            />
                          </div>
                          <Controller
                            name="productName"
                            control={control}
                            render={({ field, fieldState }) => (
                              <Field
                                data-invalid={fieldState.invalid}
                                className="flex-2"
                              >
                                <FieldLabel htmlFor="product-name">
                                  Payment for
                                </FieldLabel>
                                <Input
                                  {...field}
                                  id="product-name"
                                  aria-invalid={fieldState.invalid}
                                  placeholder="Enter a product or service"
                                  autoComplete="off"
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                        </FieldGroup>
                      </FieldSet>

                      <FieldSet>
                        <FieldGroup>
                          <Controller
                            name="description"
                            control={control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="product-description">
                                  Description
                                </FieldLabel>
                                <InputGroup>
                                  <InputGroupTextarea
                                    {...field}
                                    id="product-description"
                                    placeholder="What is this payment for?"
                                    rows={6}
                                    className="min-h-24 resize-none"
                                    aria-invalid={fieldState.invalid}
                                  />
                                  <InputGroupAddon align="block-end">
                                    <InputGroupText className="tabular-nums">
                                      {field.value.length}/100 characters
                                    </InputGroupText>
                                  </InputGroupAddon>
                                </InputGroup>
                                <FieldDescription>
                                  This will appear on the payment page and in
                                  receipts.
                                </FieldDescription>
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                          <Controller
                            name="downloadUrl"
                            control={control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="product-download-url">
                                  Download URL
                                </FieldLabel>
                                <Input
                                  {...field}
                                  id="product-download-url"
                                  aria-invalid={fieldState.invalid}
                                  placeholder="https://example.com/your-file.pdf"
                                  autoComplete="off"
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                        </FieldGroup>
                      </FieldSet>
                    </FieldGroup>
                  </form>
                </CardContent>
                <CardFooter className="flex-col gap-3 border-0 bg-transparent px-6 pb-6">
                  <Button
                    type="submit"
                    form="form-rhf-demo"
                    className="h-auto w-full rounded-xl bg-[#0f1b3d] py-3 font-semibold text-white hover:bg-[#1b2a55]"
                    disabled={isSubmitting}
                    id="submit"
                  >
                    {isSubmitting ? (
                      <div className="spinner" id="spinner"></div>
                    ) : (
                      "Create product"
                    )}
                  </Button>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Lock className="size-3" aria-hidden="true" />
                    Secured by Stripe
                  </p>
                </CardFooter>
              </Card>
            )}
            {/* When stacked: min-w-0 lets the preview shrink to the column,
                and mx-7 lines it up with the form card. Side by side, both
                go back to how they were. */}
            <div className="mx-7 min-w-0 lg:mx-0 lg:min-w-auto">
              <div className="mt-5">
                <CustomerPreview
                  productName={watchAllFields.productName}
                  description={watchAllFields.description}
                  amount={watchAllFields.amount}
                  currency={watchAllFields.currency}
                  downloadUrl={watchAllFields.downloadUrl}
                  sellerName="Helen's Studio"
                  sellerInitials="HK"
                />
              </div>
              <CreatePaymentBanner />
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
