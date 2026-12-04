# Biotiwa API

Backend service for **Biotiwa**, the e-commerce platform built for the Açaípulse product line. The API provides the business logic, persistence, authentication and external integrations required to operate the storefront and its administrative area.

The application supports product discovery, market-specific offers, shopping carts, checkout, payment processing, promotional codes and an affiliate program. It also provides administrative operations for monitoring orders, reviewing affiliate registrations and releasing eligible commissions.

The API is designed as a modular TypeScript application, with clear boundaries between business rules, application workflows and infrastructure. The current release focuses on the essential workflows of the MVP.

## Table of Contents

- [Biotiwa API](#biotiwa-api)
	- [Table of Contents](#table-of-contents)
	- [Technology Stack](#technology-stack)
	- [Architecture](#architecture)
		- [Layer Responsibilities](#layer-responsibilities)
		- [Source Organization](#source-organization)
	- [Business Modules](#business-modules)
	- [Getting Started](#getting-started)
		- [Prerequisites](#prerequisites)
		- [Installation](#installation)
		- [Start the API](#start-the-api)
	- [Environment Variables](#environment-variables)
	- [Available Scripts](#available-scripts)
	- [API Documentation](#api-documentation)
	- [Authentication and Authorization](#authentication-and-authorization)
	- [External Integrations](#external-integrations)
		- [Stripe](#stripe)
		- [Melhor Envio](#melhor-envio)
		- [Bling](#bling)
	- [Testing](#testing)
	- [Deployment](#deployment)
	- [Development Guidelines](#development-guidelines)

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Node.js | Server runtime |
| TypeScript | Type-safe application development |
| Fastify | HTTP API framework |
| PostgreSQL / Neon | Relational database and managed database hosting |
| Prisma | Database access, schema management and migrations |
| Better Auth | Authentication and session management |
| Zod | Runtime validation and HTTP schemas |
| tsyringe | Dependency injection |
| Swagger / OpenAPI | Interactive API documentation |
| Vitest | Automated testing |
| pnpm | Dependency management |
| Stripe | Checkout and payment processing |
| Melhor Envio | Shipping rates and logistics integration |
| Bling | ERP and order integration |
| Render | Backend hosting |

## Architecture

The API follows a layered, modular architecture inspired by Domain-Driven Design (DDD). Dependencies point toward the business and application layers, allowing infrastructure implementations to evolve independently.

```mermaid
flowchart TD
    Web[Next.js Storefront / Admin] --> BFF[Next.js BFF]
    BFF --> HTTP[Fastify HTTP Layer]
    HTTP --> Auth[Authentication and RBAC]
    Auth --> UC[Application Use Cases]
    UC --> Policies[Resource Authorization Policies]
    UC --> Domain[Domain Entities and Services]
    UC --> Contracts[Repository and Gateway Contracts]
    Infra[Infrastructure Implementations] --> Contracts
    Infra --> DB[(PostgreSQL / Neon)]
    Infra --> Stripe[Stripe]
    Infra --> Shipping[Melhor Envio]
    Infra --> ERP[Bling]
    Stripe --> HTTP
```

### Layer Responsibilities

| Layer | Responsibility |
| --- | --- |
| Core | Shared primitives, errors, outcomes, authentication models and authorization contracts |
| Domain | Entities, value objects, business invariants and domain rules |
| Application | Use cases, orchestration, contextual authorization and repository/gateway contracts |
| Infrastructure | Prisma repositories, HTTP controllers, routes, external integrations and persistence |
| Shared | Dependency injection configuration and cross-cutting setup |

### Source Organization

The following is a simplified representation of the project structure, rather than an exhaustive directory listing.

```text
src/
├── core/                   # Shared abstractions and authorization primitives
├── domains/
│   └── main/
│       ├── models/         # Entities and value objects
│       └── application/    # Use cases, repository contracts and services
├── env/                    # Environment configuration and validation
├── infra/                  # HTTP, database and external integrations
│   └── server.ts           # Server entry point
└── shared/                 # Dependency injection and shared configuration

prisma/                     # Database schema and migrations
```

Write-oriented repositories work with domain entities. Query repositories provide read models tailored to storefront views, administrative lists and dashboards, without requiring complete domain aggregates to be loaded.

## Business Modules

| Module | Responsibilities |
| --- | --- |
| Authentication and users | Account registration, sign-in, sessions, user profiles, addresses and consent records |
| Commerce | Markets, products, offers, offer items and order bumps |
| Cart | Persistent customer carts, cart items and checkout preparation |
| Checkout and orders | Server-side pricing, checkout summaries, order creation and purchase snapshots |
| Payments | Stripe Checkout Sessions, webhook processing and payment state synchronization |
| Shipping | Shipping quotes, selected rates and shipping address snapshots |
| Promotions | Coupons, affiliate codes, discount validation and redemption tracking |
| Affiliates | Registration, administrative review, self-service code creation and affiliate dashboards |
| Commissions | Commission calculation, retention periods, eligibility and administrative release |
| Administration | Operational dashboard, affiliate review, commission management and order inspection |
| ERP integration | Bling connection and order synchronization workflows |

## Getting Started

### Prerequisites

- Node.js 24.x, or the runtime version declared by the repository.
- pnpm, using the version specified in `package.json`.
- Access to a PostgreSQL database (a development Neon database can be used).
- Sandbox or test credentials for external services when testing integrated workflows.
- Stripe CLI, if testing payment webhooks locally.

### Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/Mathews-mw/biotiwa-api.git
cd biotiwa-api
pnpm install --frozen-lockfile
```

Create a local `.env` file using the configuration described below. Use the repository's environment template, if available.

Generate the Prisma client and apply existing migrations to your development database:

```bash
pnpm exec prisma generate
pnpm exec prisma migrate deploy
```

For development involving intentional schema changes, create a migration with:

```bash
pnpm exec prisma migrate dev --name describe_your_change
```

Review the generated migration before committing it. Never use `migrate dev` or database reset commands against the production database.

Before testing commerce flows, ensure the development database contains the required markets, products, offers and affiliate program settings. Use the repository's seed or existing setup procedure where available.

### Start the API

```bash
pnpm dev
```

The local URL depends on the configured `HOST` and `PORT`. With the example configuration below:

- API base URL: `http://localhost:3734/api`
- Interactive API documentation: `http://localhost:3734/api/docs`

## Environment Variables

The environment configuration is validated at application startup. Refer to `env.example` for the current schema and the authoritative list of required variables.

The following is a minimal example of the core configuration. It is not a complete environment file for every integration.

```dotenv
NODE_ENV=development
HOST=localhost
PORT=3734

DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"

BETTER_AUTH_SECRET="replace-with-a-secure-random-secret"
BETTER_AUTH_URL="http://localhost:3734"
WEB_APP_URL="http://localhost:3000"
```

| Variable | Description |
| --- | --- |
| `NODE_ENV` | Application execution environment |
| `HOST` | Server bind address; typically `0.0.0.0` in hosted environments |
| `PORT` | HTTP server port |
| `DATABASE_URL` | PostgreSQL application connection string |
| `DIRECT_URL` | Direct database connection, when required by Prisma configuration |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth |
| `BETTER_AUTH_URL` | Public base URL used by the authentication service |
| `WEB_APP_URL` | Frontend application origin |

Integrated workflows also require Stripe API and webhook credentials, Bling OAuth credentials, and Melhor Envio credentials and callback configuration. Use the exact variable names defined in the current environment schema; the integration-specific names are intentionally not guessed here.

Keep `.env` files, access tokens, API keys and database credentials out of source control. Use distinct credentials for development, testing and production.

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Build the API for production |
| `pnpm start` | Run the production build |
| `pnpm lint` | Run the configured lint checks |
| `pnpm test` | Run the configured test suite |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm test:cov` | Run tests with coverage reporting |
| `pnpm test:debug` | Run the configured test debugging workflow |
| `pnpm test:e2e` | Run end-to-end tests |
| `pnpm test:e2e:watch` | Run end-to-end tests in watch mode |

Refer to `package.json` for the exact behavior and configuration of each script.

## API Documentation

The API exposes HTTP endpoints under the `/api` prefix. Swagger UI provides interactive OpenAPI documentation, including request parameters, payload schemas and response contracts.

```text
GET /api/docs
```

The following routes illustrate the main application workflows. Paths are relative to `/api`; the registered routes and Swagger documentation are the authoritative reference for the deployed version.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/commerce/offers` | Retrieve storefront offers |
| `GET` | `/users/me` | Retrieve the authenticated user |
| `POST` | `/checkout/summary` | Calculate the checkout summary |
| `POST` | `/checkout/sessions` | Create or reuse a checkout session |
| `POST` | `/affiliates/register` | Request affiliate registration |
| `GET` | `/affiliates/me/dashboard` | Retrieve the affiliate dashboard |
| `GET` | `/affiliates/me/sales` | List the affiliate's sales |
| `GET` | `/affiliates/me/promotion-codes` | List the affiliate's codes |
| `POST` | `/affiliates/me/promotion-codes` | Create a self-service affiliate code |
| `GET` | `/affiliates/me/promotion-code-settings` | Retrieve code creation constraints |
| `GET` | `/admin/dashboard` | Retrieve administrative metrics |
| `GET` | `/admin/affiliates` | List affiliate registrations |
| `PATCH` | `/admin/affiliates/:affiliateId/review` | Review a pending affiliate registration |
| `GET` | `/admin/affiliate-commissions` | List and filter commissions |
| `POST` | `/admin/affiliate-commissions/release-eligible` | Release eligible commissions |
| `GET` | `/admin/orders` | List and filter orders |
| `GET` | `/admin/orders/:orderId` | Retrieve order details |
| `POST` | `/webhooks/stripe` | Process Stripe events |

HTTP schemas use Zod for validation. Application errors are mapped to HTTP responses through the API's error handling layer, with business-specific error codes where applicable. HTTP payloads generally use `snake_case`, while application models use TypeScript naming conventions.

Administrative listings support pagination and domain-specific filters. The dashboard accepts a `days` parameter for period-based metrics.

## Authentication and Authorization

Authentication is provided by Better Auth using session-based authentication. The storefront communicates with the API through the Next.js backend-for-frontend (BFF), forwarding the authentication cookies as required.

Authorization is based on a code-defined role-based access control (RBAC) model. User roles are persisted in the database, while permissions are defined in the application source code.

| Role | Access |
| --- | --- |
| `CUSTOMER` | Customer-facing operations, subject to permissions and resource ownership |
| `ADMIN` | Administrative operations explicitly granted by the permission map |

The authorization model separates three concerns:

- **Authentication:** identifies the user from a valid session.
- **RBAC:** `AuthAbility` and `verifyUserPermissions` validate the role's ability to perform an action on a resource type.
- **Resource authorization:** `AuthorizationService` and contextual policies validate access to specific resources, including ownership of users, addresses, carts and orders.

Administrative actions use explicit permissions such as `readAll`, `review` and `release`. Global administrative queries must not rely solely on customer-facing `read` permissions.

An affiliate is a business relationship associated with a user, not a separate authentication role. Affiliate status and commercial eligibility are validated independently of RBAC.

Resource authorization must be enforced by the API, not by the visibility of frontend components. When introducing a new customer-facing resource, explicitly define its ownership or access scope.

## External Integrations

### Stripe

Stripe handles payment checkout and payment lifecycle events. Configure the webhook endpoint and signing secret for the correct Stripe environment. Verify incoming webhook signatures before processing events.

To forward test events to a local server using Stripe CLI:

```bash
stripe login
stripe listen --forward-to localhost:3734/api/webhooks/stripe
```

Use the signing secret printed by the CLI in the local webhook configuration. Test-mode credentials and events must remain separate from production.

### Melhor Envio

Melhor Envio is used for shipping-related operations, including shipping quotes and selected rate information. Configure the integration credentials and OAuth callback settings according to the current application configuration and provider environment.

### Bling

Bling provides the ERP integration used for order synchronization and related commercial operations. OAuth connection data and synchronization logic belong to the backend integration layer. Verify credentials, callback URLs and external account configuration before testing synchronization.

External API calls must remain isolated behind infrastructure adapters or gateways, rather than being embedded directly in controllers or domain entities.

## Testing

Run the configured automated tests:

```bash
pnpm test
pnpm test:e2e
pnpm test:cov
```

Use an isolated test database and sandbox credentials. Never run destructive test setup against production data.

Important regression scenarios include authentication and permission enforcement, resource ownership, checkout totals, repeated payment events, promotion usage limits, affiliate self-redemption, commission creation and release, and administrative access restrictions.

In addition to automated tests, use Swagger and provider sandbox environments to validate the complete checkout and integration workflows.

## Deployment

The backend is hosted on Render, with PostgreSQL hosted on Neon and the storefront hosted separately on Vercel.

A typical build and start configuration is:

```bash
# Build
pnpm install --frozen-lockfile
pnpm exec prisma generate
pnpm build

# Start
pnpm start
```

Apply reviewed database migrations as a controlled release step:

```bash
pnpm exec prisma migrate deploy
```

For production, configure `NODE_ENV=production`, bind to `0.0.0.0`, use the hosting provider's assigned port, and configure the production database, frontend origin, authentication URL and integration credentials.

Before releasing, verify session and cookie behavior through the BFF, CORS configuration, database migrations, production webhook registration and administrative permissions. Restrict access to interactive API documentation as appropriate for the deployment.

## Development Guidelines

- Keep controllers focused on HTTP input, use case invocation and response serialization.
- Keep business rules in domain entities, domain services and application use cases.
- Depend on repository and gateway contracts, not concrete infrastructure implementations, in the application layer.
- Register infrastructure implementations and use cases through the dependency injection container.
- Use dedicated query repositories for administrative projections and aggregate metrics.
- Validate request payloads with Zod and keep API contracts consistent.
- Treat authorization, ownership and domain state validation as separate responsibilities.
- Preserve purchase snapshots and use transactions, uniqueness constraints and conditional state transitions where needed for financial consistency.
- Store money in integer minor units and percentages in basis points; preserve the currency in all financial records.
- Avoid logging secrets, session tokens, checkout URLs and unnecessary customer personal information.
- Use Conventional Commits for commit messages (for example, `feat: add admin dashboard metrics`).