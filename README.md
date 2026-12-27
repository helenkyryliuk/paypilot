# PayPilot 💳

[![CI](https://github.com/helenkyryliuk/paypilot/actions/workflows/ci.yml/badge.svg)](https://github.com/helenkyryliuk/paypilot/actions/workflows/ci.yml)

PayPilot is a full-stack payment links application designed for content creators and digital product sellers to create shareable payment links and accept secure online payments through Stripe.

This MVP demonstrates modern frontend architecture, TypeScript, API integration, payment workflows, form handling, and full-stack collaboration between a React frontend and Node.js backend.

It also has **AI built in, with guardrails I designed**: an AI agent that fixes GitHub issues (including the ones Rollbar opens when the live app hits an error), and an MCP server, a sales assistant that lets AI apps like Claude answer questions about your sales. See [Built-in AI and Guardrails](#-built-in-ai-and-guardrails).

**🔗 Live demo: [paypilot-nz.vercel.app](https://paypilot-nz.vercel.app)**

Click **Try the demo** to open the creator dashboard with sample data (no sign-up needed). Create a payment link, open it, and pay with Stripe's test card `4242 4242 4242 4242` (any future expiry date and any CVC). The payment appears in the dashboard once Stripe's webhook confirms it.

The demo runs in Stripe **test mode**, so no real money moves. Editing and deleting links are turned off in the demo, and the sample data is reset regularly.

[![PayPilot landing page](docs/landing-page.png)](https://paypilot-nz.vercel.app)

**Dashboard**: revenue for the last 7, 30 or 90 days compared with the period before, with the latest payments and the best-selling products below:

![PayPilot demo dashboard](docs/demo-dashboard.png)

**Your products**, each with its status, completed payments and revenue:

![Your products page](docs/payment-links.png)

**Create a product**, with a live checkout preview of what the customer will see:

![Create product page](docs/create-payment.png)

**Payment confirmation**, shown once Stripe's webhook has confirmed the payment:

![Payment confirmation page](docs/payment-success.png)

---

## ✅ Project Status

### Working now

- Public landing page
- **Creator dashboard**: revenue for the last 7, 30 or 90 days, with a chart of how it built up compared with the period before; successful payments, average payment and active links; the latest payments of every status; and the best-selling links
- **Payment links page**: every payment link with its status, number of completed payments and revenue
- **Create payment links** with a unique, shareable public URL, then copy or open them from the Payment Links page
- **Public payment page** with Stripe Payment Element (card details go straight to Stripe, never to PayPilot)
- **Stripe webhook** that verifies every event's signature before recording a payment as succeeded
- **Payment confirmation page** that waits for the webhook, then shows the receipt (and the download link for digital products)
- **Demo mode** with realistic sample data and a reset script (`npm run db:seed`)
- **Error tracking with Rollbar**: errors from the browser and the API are reported with the deployed commit, and each new one opens a GitHub issue
- **Issue-fixing agent**: when I tag `@claude` on an issue, Claude Code (in GitHub Actions) finds the root cause and commits a fix to a new branch, for me to review and merge, within the guardrails below
- **MCP server for AI assistants**: Claude Code can answer questions such as "How much did Portfolio Review earn in November?" through PayPilot's API (see [src/mcp/README.md](src/mcp/README.md))

### In progress

- Recording **failed payments** (`payment_intent.payment_failed`)
- Creating the Stripe PaymentIntent when the buyer is ready to pay, not on every page view
- **Analytics** charts (revenue and payments over time)
- **Payment Links** page
- **Authentication** and multiple sellers
- **Automated tests** for the payment flow and the Stripe webhook

## 🤖 Built-in AI and Guardrails

I built AI into PayPilot: an **issue-fixing agent**, and an **MCP server** that works as a sales assistant for AI apps. I also designed the guardrails that decide what they can touch. I review and merge every change myself.

### Issue-fixing agent

One agent, with two ways for issues to reach it:

```text
Issue I write             Error in the live app (browser or API)
     │                         │  Rollbar records it, with the stack trace
     │                         ▼
     │                    Issue opened by Rollbar's GitHub integration
     │                         │
     └────────────┬────────────┘
                  ▼
GitHub issue: I comment "@claude please fix this"
                  │
                  ▼
Claude Code agent (GitHub Actions) finds the root cause,
commits a fix to a new branch, and explains it on the issue
                  │
                  ▼
I check the branch (on my own or with Claude Code)
and decide whether to open a pull request
                  │
                  ▼
CI: lint + type-checked build must pass
                  │
                  ▼
I merge, and Vercel deploys
```

- **The agent**: Claude Code runs in GitHub Actions (`.github/workflows/claude.yml`) and follows the rules in [CLAUDE.md](CLAUDE.md). It only pushes a branch and comments on the issue. Opening the pull request is my decision.
- **Rollbar**: reports errors from the browser (`src/client/lib/errorReporting.ts`) and from the Express API (`src/server/lib/errorReporting.ts`), tagged with the environment and the deployed commit. Source maps turn minified browser stack traces back into source lines, and only errors from PayPilot's own scripts are reported, so browser-extension noise doesn't become issues. Rollbar's GitHub integration opens an issue for each new error, and CLAUDE.md has extra rules for fixing those.

**Real runs:**

- **An issue I wrote**: the copy button on "Payment link created" didn't copy ([issue #19](https://github.com/helenkyryliuk/paypilot/issues/19)). I tagged `@claude`, the agent fixed it on a branch, and I opened and merged [PR #20](https://github.com/helenkyryliuk/paypilot/pull/20).
- **An error Rollbar reported**: a request without a currency crashed the create-payment-link API with a `TypeError`, and Rollbar opened [issue #25](https://github.com/helenkyryliuk/paypilot/issues/25). I tagged `@claude`, and in under two minutes the agent traced it to a missing check and pushed a fix to a branch. I opened [PR #26](https://github.com/helenkyryliuk/paypilot/pull/26), which returns a clear `400 Currency is required` instead of crashing and explains the root cause. CI passed, and I reviewed and merged it.

### Sales assistant (MCP server)

An [MCP](https://modelcontextprotocol.io) server that gives AI apps such as Claude Code and Claude Desktop two tools, `list_payment_links` and `get_revenue_summary`. With them, Claude can answer questions such as "Which product earns the most?" from PayPilot's data.

- **Read-only**: the tools can look at sales, never change them.
- **Through the API, not the database**: the tools call PayPilot's REST API, so the app's own checks apply to the AI too.

Setup and usage: [src/mcp/README.md](src/mcp/README.md).

### Guardrails

| Guardrail | How it works |
| --- | --- |
| **Starts only when I ask** | The agent runs only when I tag `@claude` on an issue (`.github/workflows/claude.yml`). An error alone never changes any code. |
| **Payment code is off limits** | The Stripe webhook, payments controller and checkout code are off limits. If a fix needs them, the agent stops and explains on the issue, and I make the change. |
| **Fix the cause, not the report** | Every PR explains the root cause. Hiding an error (for example with an empty `catch`) so Rollbar stops reporting it doesn't count as a fix. |
| **Small, scoped changes** | One issue, one small PR. No database schema, migration, deployment config, environment variable or dependency changes without asking first, and never any secrets. |
| **Ask when unclear** | If an issue is unclear, the agent asks a question on it instead of guessing. |
| **CI must pass** | Lint and a full type-checked build run on every pull request (`.github/workflows/ci.yml`, read-only permissions). I review a fix only once CI is green. |
| **I decide what ships** | The agent only pushes a branch. I review it, open the pull request and merge it myself. |
| **Read-only data for the AI** | The MCP tools only read, and only through the API. |

The agent's rules live in [CLAUDE.md](CLAUDE.md), which Claude Code reads before every task.

## 🛠 Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- React Hook Form
- Tailwind CSS
- shadcn/ui
- Axios
- Lucide React

### Backend

- Node.js
- Express
- Prisma ORM
- PostgreSQL
- Neon
- Stripe API

### AI and automation

- Claude Code (agent in GitHub Actions)
- Model Context Protocol (MCP) TypeScript SDK
- Rollbar (error tracking, with its GitHub integration)
- GitHub Actions (CI and the agent)

### Testing (planned)

- React Testing Library
- Jest
- Accessibility-focused queries

---

## 🏗 Architecture

PayPilot separates frontend presentation, API communication, business logic, and persistence concerns.

```text
React + TypeScript
        │
        │ REST API
        ▼
Node.js + Express
        │
        ├──── Stripe API
        │
        ▼
Prisma ORM
        │
        ▼
Neon PostgreSQL
```

The frontend follows a feature-oriented structure to keep functionality modular and easy to extend.

```text
src/
├── components/
├── features/
│   ├── payment-links/
│   ├── payments/
│   └── analytics/
├── pages/
├── services/
├── types/
├── hooks/
└── utils/
```

---

## 💳 Payment Flow

A seller creates a payment link containing:

- Product name
- Description
- Amount
- Currency

PayPilot generates a unique slug that can be shared with a customer.

Example:

```text
/pay/my-product-link
```

When a customer visits the payment page:

1. The frontend requests the payment link using its slug.
2. The backend validates the payment link.
3. The backend creates a Stripe PaymentIntent.
4. Stripe returns a `clientSecret`.
5. The frontend renders Stripe Payment Element.
6. Stripe securely processes the payment.
7. The customer is redirected to the success state once payment is confirmed.

The Stripe secret key always remains on the server and is never exposed to the browser.

---

## 🔌 API

### Get public payment page

```http
GET /api/public/payment-links/:slug
```

Example response:

```json
{
  "paymentLink": {
    "id": "payment-link-id",
    "slug": "design-consultation",
    "productName": "Design Consultation",
    "description": "60 minute consultation",
    "amount": 120,
    "currency": "nzd",
    "sellerName": "PayPilot Seller"
  },
  "clientSecret": "pi_..."
}
```

---

### Create payment link

```http
POST /api/payment-links
```

Example request:

```json
{
  "productName": "Design Consultation",
  "description": "60 minute consultation",
  "amount": 120,
  "currency": "nzd"
}
```

---

### Stripe webhook

```http
POST /api/payments/webhook
```

Stripe webhooks are used to synchronise payment status with PayPilot after payment events occur.

---

## 🗄 Data Model

### User

Represents a PayPilot seller.

### PaymentLink

Stores information required to generate a public payment page.

```text
PaymentLink
├── id
├── slug
├── productName
├── description
├── amount
├── currency
├── status
├── clicks
└── userId
```

### Payment

Stores individual payment records.

```text
Payment
├── id
├── amount
├── currency
├── status
├── stripePaymentIntentId
├── paymentLinkId
├── userId
└── createdAt
```

Amounts are stored internally in the smallest currency unit and converted for display in the frontend.

---

## 🚦 Application States

Special attention is given to handling real-world asynchronous UI states.

The application includes:

- Loading states
- Empty states
- Validation errors
- API errors
- Payment processing
- Payment success
- Payment failure
- Expired payment links
- Missing payment links

For example:

```text
Payment Link
    │
    ├── Loading
    │
    ├── Available
    │      └── Payment processing
    │             ├── Success
    │             └── Failure
    │
    ├── Expired
    │
    └── Not Found
```

---

## ♿ Accessibility

Accessibility is considered throughout the application.

Examples include:

- Semantic HTML
- Proper form labels
- Keyboard-accessible interactions
- Accessible error messages
- Clear loading and payment feedback

---

## 🧪 Testing Strategy (planned)

Tests are not written yet; they are the next milestone, starting with the payment flow and the Stripe webhook.

The planned frontend tests focus on user behaviour rather than implementation details, covering:

- Form validation
- Payment link creation
- Loading states
- API failures
- User interactions
- Accessible form controls
- Success and error flows

Example of the planned style:

```tsx
expect(
  screen.getByRole("button", {
    name: /create payment link/i,
  }),
).toBeInTheDocument();
```

---

## 🔐 Security

PayPilot follows several important payment security principles:

- Stripe secret keys are stored only on the backend
- Payment details are handled directly by Stripe
- Sensitive card information is never stored by PayPilot
- PaymentIntent creation happens server-side
- Environment variables are excluded from source control
- Webhook events are verified before processing

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` in the project root and fill it in. One file serves both the server and the browser code:

```env
# Server (never exposed to the browser)
DATABASE_URL=your_neon_database_url
STRIPE_SECRET_KEY=your_stripe_test_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
PORT=5000
# Optional: Rollbar server token. Unset: errors are only logged.
# ROLLBAR_SERVER_TOKEN=your_rollbar_post_server_item_token

# Browser (Vite builds VITE_* variables into the frontend)
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_test_publishable_key
# Optional: Rollbar browser token (public by design: it can only send errors).
# VITE_ROLLBAR_CLIENT_TOKEN=your_rollbar_post_client_item_token

# Optional: production shows only the landing page unless this is "true".
# Local development always has the app on.
# VITE_APP_ENABLED=true

# Optional: demo mode hides editing and deleting links on the Payment Links
# page and blocks them in the API (read by both the frontend and the server).
# VITE_DEMO_MODE=true
```

The frontend calls the API on the same origin (`/api`), so no API URL is needed.

> Never commit `.env` files or Stripe secret keys to Git.

---

## 🚀 Getting Started

The frontend and the Express API run together as one app.

### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/helenkyryliuk/paypilot.git
```

```bash
cd paypilot
```

```bash
npm install
```

Installing also generates the Prisma client (`postinstall` runs `prisma generate`).

---

### 2. Configure environment variables

```bash
cp .env.example .env
```

Then fill in the values described in the Environment Variables section above.

---

### 3. Set up the database

```bash
npx prisma migrate dev
```

```bash
npm run db:seed
```

The seed script creates the demo seller account that payment links belong to.

---

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:5000](http://localhost:5000). The React app and the API share this port.

---

## ☁️ Deployment

PayPilot is deployed on **Vercel**, and every push to `main` deploys automatically:

- The React app is built with Vite and served as static files.
- The Express app runs as a single Vercel Function (`api/index.ts`). `vercel.json` routes `/api/*` to it and every other path to the React app.
- Database schema changes are applied to production with `npm run db:migrate:deploy`.
- `VITE_APP_ENABLED` is a feature flag: while it is unset, production serves only the landing page.
- `VITE_DEMO_MODE` turns on demo mode for the public demo, and `npm run db:seed` resets the demo data.
- Vercel Web Analytics counts page visits. Only the page path is sent, never what follows the `?` (`src/client/lib/webAnalytics.ts`).

---

## 🧭 Main Pages

```text
/                    Landing page
/dashboard           Dashboard: sales totals, charts and recent payments
/payment-links       All payment links
/create-payment      Create a payment link
/analytics           Analytics (coming soon)
/pay/:slug           Public payment page
/pay/:slug/success   Payment confirmation
```

### Dashboard

See revenue for the last 7, 30 or 90 days and a chart of how it built up compared with the period before, plus successful payments, average payment, the latest payments with their status and the best-selling links. Times are in New Zealand time.

### Payment Links

See every payment link with its status, completed payments and revenue, and copy or open each link.

### Create

Create a new payment link.

### Analytics

Coming soon: revenue and payment charts.

### Public Payment Page

Customers use `/pay/:slug` to securely complete their payment.

---

## 🎯 Engineering Goals

PayPilot was intentionally designed as more than a simple CRUD application.

The project focuses on demonstrating:

- Clean frontend architecture
- Strong TypeScript usage
- Complex UI state management
- API abstraction
- Third-party integrations
- Secure payment workflows
- Maintainable component design
- Form architecture
- Accessibility
- AI agents with guardrails
- Automated testing (in progress)
- Error and edge-case handling
- Product-focused frontend development

---

## 🗺 Future Improvements

Potential future additions include:

- Authentication and user accounts
- Advanced payment analytics
- Payment-link expiration
- Single-use payment links
- Refund management
- Email receipts
- Recording failed and refunded payments from webhook events
- Additional currencies
- Subscription payments
- Automated tests for the payment flow and Stripe webhook

---

## 👩‍💻 About the Project

PayPilot was built as a portfolio project to stay actively engaged with modern frontend and SaaS development practices while exploring payment architecture using Stripe.

The project reflects my professional interests in:

- React and TypeScript
- SaaS products
- Payment experiences
- Complex frontend state
- Scalable application architecture
- Accessibility
- Testing
- Customer-focused product development

---

## 📄 License

This project is intended for portfolio and educational purposes.
