/* eslint-disable @typescript-eslint/no-explicit-any */
import { container } from 'tsyringe';

import { DEPENDENCY_IDENTIFIERS, DependencyIdentifiers } from './dependency-identifiers';

import { BetterAuthIdentityProvider } from '@/infra/auth/better-auth-identity-provider';

import { PaymentService } from '@/services/payments/payment-service';
import { BlingGatewayService } from '@/services/bling/bling-gateway-service';
import { BlingAuthenticationService } from '@/services/bling/bling-authentication-service';
import { MelhorEnvioShippingService } from '@/services/melhor-envio/melhor-envio-shipping-service';
import { MelhorEnvioAuthenticationService } from '@/services/melhor-envio/melhor-envio-authentication-service';
import { ShippingRateResolver } from '@/domains/main/application/modules/shipping/services/shipping-rate-resolver';
import { PromotionCodeResolver } from '@/domains/main/application/modules/promotions/services/promotion-code-resolver';

import { EnqueueBlingOrderSyncUseCase } from '@/domains/main/application/modules/integrations/bling/use-cases/enqueue-bling-order-sync-use-case';
import { ProcessNextBlingOrderSyncUseCase } from '@/domains/main/application/modules/integrations/bling/use-cases/process-next-bling-order-sync-use-case';
import { ProcessBlingOrderSyncBatchUseCase } from '@/domains/main/application/modules/integrations/bling/use-cases/process-bling-order-sync-batch-use-case';
import { ResolveShippingRateForCheckoutUseCase } from '@/domains/main/application/modules/shipping/use-cases/resolve-shipping-rate-for-checkout-use-case';
import { GetValidMelhorEnvioAccessTokenUseCase } from '@/domains/main/application/modules/integrations/melhor-envio/use-cases/get-valid-melhor-envio-access-token-use-case';

import { PrismaUsersRepository } from '@/infra/database/repositories/users/prisma-users-repository';
import { PrismaCartsRepository } from '@/infra/database/repositories/carts/prisma-carts-repository';
import { PrismaOrderRepository } from '@/infra/database/repositories/orders/prisma-order-repository';
import { PrismaOffersRepository } from '@/infra/database/repositories/commerce/prisma-offers-repository';
import { PrismaAccountsRepository } from '@/infra/database/repositories/users/prisma-accounts-repository';
import { PrismaSessionsRepository } from '@/infra/database/repositories/users/prisma-sessions-repository';
import { PrismaMarketsRepository } from '@/infra/database/repositories/commerce/prisma-markets-repository';
import { PrismaPaymentRepository } from '@/infra/database/repositories/payments/prisma-payment-repository';
import { PrismaAddressesRepository } from '@/infra/database/repositories/users/prisma-addresses-repository';
import { PrismaProductsRepository } from '@/infra/database/repositories/commerce/prisma-products-repository';
import { PrismaOfferItemsRepository } from '@/infra/database/repositories/commerce/prisma-offer-items-repository';
import { PrismaOrderBumpsRepository } from '@/infra/database/repositories/commerce/prisma-order-bumps-repository';
import { PrismaUserConsentsRepository } from '@/infra/database/repositories/users/prisma-user-consents-repository';
import { PrismaShippingQuoteRepository } from '@/infra/database/repositories/shipping/prisma-shipping-quote-repository';
import { PrismaCustomerProfilesRepository } from '@/infra/database/repositories/users/prisma-customer-profiles-repository';
import { PrismaConsentTermsRepository } from '@/infra/database/repositories/consent-terms/prisma-consent-terms-repository';
import { PrismaCommerceCatalogRepository } from '@/infra/database/repositories/commerce/prisma-commerce-catalog-repository';
import { PrismaPromotionCodesRepository } from '@/infra/database/repositories/promotions/prisma-promotion-codes-repository';
import { PrismaBlingOrderSyncRepository } from '@/infra/database/repositories/integrations/bling/prisma-bling-order-sync-repository';
import { PrismaBlingConnectionRepository } from '@/infra/database/repositories/integrations/bling/prisma-bling-connection-repository';
import { PrismaPromotionRedemptionRepository } from '@/infra/database/repositories/promotions/prisma-promotion-redemption-repository';
import { PrismaStripeWebhookEventRepository } from '@/infra/database/repositories/events/stripe/prisma-stripe-webhook-event-repository';
import { PrismaMelhorEnvioConnectionRepository } from '@/infra/database/repositories/integrations/melhor-envio/prisma-melhor-envio-connection-repository';
import { PrismaMelhorEnvioOAuthStateRepository } from '@/infra/database/repositories/integrations/melhor-envio/prisma-melhor-envio-oauth-state-repository';
import { PromotionResolverService } from '@/domains/main/application/modules/promotions/services/promotion-resolver-service';
import { PromotionRedemptionLifecycleService } from '@/domains/main/application/modules/promotions/services/promotion-redemption-lifecycle-service';
import { PrismaAffiliateRepository } from '@/infra/database/repositories/affiliates/prisma-affiliates-repository';
import { PrismaAffiliatePromotionCodesRepository } from '@/infra/database/repositories/affiliates/prisma-affiliate-promotion-codes-repository';
import { PrismaAffiliateProgramSettingsRepository } from '@/infra/database/repositories/affiliates/prisma-affiliate-program-settings-repository';
import { AffiliatePromotionValidator } from '@/domains/main/application/modules/affiliates/services/affiliate-promotion-validator';
import { PrismaAffiliateCommissionRepository } from '@/infra/database/repositories/affiliates/prisma-affiliate-commission-repository';
import { CreateAffiliateCommissionForOrderUseCase } from '@/domains/main/application/modules/affiliates/use-cases/create-affiliate-commission-for-order-use-case';
import { CancelAffiliateCommissionByOrderUseCase } from '@/domains/main/application/modules/affiliates/use-cases/cancel-affiliate-commission-by-order-use-case';
import { PrismaAffiliateDashboardRepository } from '@/infra/database/repositories/affiliates/prisma-affiliate-dashboard-repository';
import { PrismaAffiliateSalesRepository } from '@/infra/database/repositories/affiliates/prisma-affiliate-sales-repository';
import { PrismaOrderAuthorizationRepository } from '@/infra/database/repositories/authorization/prisma-order-authorization-repository';
import { UserSelfAccessPolicy } from '@/domains/main/application/authorization/policies/user-self-access.policy';
import { AuthorizationService } from '@/domains/main/application/authorization/authorization-service';
import { OrderOwnershipPolicy } from '@/domains/main/application/authorization/policies/order-ownership-policy';
import { PrismaCartAuthorizationRepository } from '@/infra/database/repositories/authorization/prisma-cart-authorization-repository';
import { CartOwnershipPolicy } from '@/domains/main/application/authorization/policies/cart-ownership-policy';
import { PrismaAddressAuthorizationRepository } from '@/infra/database/repositories/authorization/prisma-address-authorization-repository';
import { AddressOwnershipPolicy } from '@/domains/main/application/authorization/policies/address-ownership-policy';
import { PrismaAdminAffiliateQueryRepository } from '@/infra/database/repositories/admin/prisma-admin-affiliate-query-repository';
import { PrismaAffiliateAuthorizationRepository } from '@/infra/database/repositories/authorization/prisma-affiliate-authorization-repository';
import { AffiliateOwnershipPolicy } from '@/domains/main/application/authorization/policies/affiliate-ownership-policy';
import { PrismaAdminAffiliateCommissionQueryRepository } from '@/infra/database/repositories/admin/prisma-admin-affiliate-commission-query-repository';
import { PrismaAdminOrderQueryRepository } from '@/infra/database/repositories/admin/prisma-admin-order-query-repository';
import { PrismaAdminDashboardQueryRepository } from '@/infra/database/repositories/admin/prisma-admin-dashboard-query-repository';

type Constructor<T> = new (...args: any[]) => T;

function registerSingleton<T>(identifier: DependencyIdentifiers, implementation: Constructor<T>) {
	container.registerSingleton(identifier, implementation);
}

// Repositories
registerSingleton(DEPENDENCY_IDENTIFIERS.USERS_REPOSITORY, PrismaUsersRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.ACCOUNTS_REPOSITORY, PrismaAccountsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.SESSIONS_REPOSITORY, PrismaSessionsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.ADDRESSES_REPOSITORY, PrismaAddressesRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.CONSENT_TERMS_REPOSITORY, PrismaConsentTermsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.USER_CONSENTS_REPOSITORY, PrismaUserConsentsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.CUSTOMER_PROFILES_REPOSITORY, PrismaCustomerProfilesRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.PRODUCTS_REPOSITORY, PrismaProductsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.ORDER_BUMPS_REPOSITORY, PrismaOrderBumpsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.OFFERS_REPOSITORY, PrismaOffersRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.OFFER_ITEMS_REPOSITORY, PrismaOfferItemsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.MARKETS_REPOSITORY, PrismaMarketsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.COMMERCE_CATALOG_REPOSITORY, PrismaCommerceCatalogRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.CARTS_REPOSITORY, PrismaCartsRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.ORDER_REPOSITORY, PrismaOrderRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.PAYMENT_REPOSITORY, PrismaPaymentRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.STRIPE_WEBHOOK_EVENT_REPOSITORY, PrismaStripeWebhookEventRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.BLING_CONNECTION_REPOSITORY, PrismaBlingConnectionRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.BLING_ORDER_SYNC_REPOSITORY, PrismaBlingOrderSyncRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.MELHOR_ENVIO_CONNECTION_REPOSITORY, PrismaMelhorEnvioConnectionRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.MELHOR_ENVIO_OAUTH_STATE_REPOSITORY, PrismaMelhorEnvioOAuthStateRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.SHIPPING_QUOTE_REPOSITORY, PrismaShippingQuoteRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.PROMOTION_CODES_REPOSITORY, PrismaPromotionCodesRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.PROMOTION_REDEMPTION_REPOSITORY, PrismaPromotionRedemptionRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.AFFILIATES_REPOSITORY, PrismaAffiliateRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.AFFILIATE_PROMOTION_CODES_REPOSITORY, PrismaAffiliatePromotionCodesRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.AFFILIATE_COMMISSION_REPOSITORY, PrismaAffiliateCommissionRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.AFFILIATE_DASHBOARD_REPOSITORY, PrismaAffiliateDashboardRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.AFFILIATE_SALES_REPOSITORY, PrismaAffiliateSalesRepository);
registerSingleton(
	DEPENDENCY_IDENTIFIERS.AFFILIATE_PROGRAM_SETTINGS_REPOSITORY,
	PrismaAffiliateProgramSettingsRepository
);
registerSingleton(DEPENDENCY_IDENTIFIERS.ADMIN_AFFILIATE_QUERY_REPOSITORY, PrismaAdminAffiliateQueryRepository);
registerSingleton(
	DEPENDENCY_IDENTIFIERS.ADMIN_AFFILIATE_COMMISSION_QUERY_REPOSITORY,
	PrismaAdminAffiliateCommissionQueryRepository
);
registerSingleton(DEPENDENCY_IDENTIFIERS.ADMIN_DASHBOARD_QUERY_REPOSITORY, PrismaAdminDashboardQueryRepository);

// Providers
registerSingleton(DEPENDENCY_IDENTIFIERS.IDENTITY_PROVIDER, BetterAuthIdentityProvider);

// Services
registerSingleton(DEPENDENCY_IDENTIFIERS.PAYMENT_SERVICE, PaymentService);
registerSingleton(DEPENDENCY_IDENTIFIERS.BLING_GATEWAY_SERVICE, BlingGatewayService);
registerSingleton(DEPENDENCY_IDENTIFIERS.BLING_AUTHENTICATION, BlingAuthenticationService);
registerSingleton(DEPENDENCY_IDENTIFIERS.MELHOR_ENVIO_AUTHENTICATION, MelhorEnvioAuthenticationService);
registerSingleton(DEPENDENCY_IDENTIFIERS.SHIPPING_SERVICE, MelhorEnvioShippingService);
registerSingleton(DEPENDENCY_IDENTIFIERS.SHIPPING_RATE_RESOLVER, ShippingRateResolver);
registerSingleton(DEPENDENCY_IDENTIFIERS.PROMOTION_CODE_RESOLVER, PromotionCodeResolver);
registerSingleton(DEPENDENCY_IDENTIFIERS.PROMOTION_RESOLVER_SERVICE, PromotionResolverService);
registerSingleton(DEPENDENCY_IDENTIFIERS.PROMOTION_REDEMPTION_LIFECYCLE_SERVICE, PromotionRedemptionLifecycleService);
registerSingleton(DEPENDENCY_IDENTIFIERS.AFFILIATE_PROMOTION_VALIDATOR, AffiliatePromotionValidator);

// Use cases
registerSingleton(DEPENDENCY_IDENTIFIERS.ENQUEUE_BLING_ORDER_SYNC_USE_CASE, EnqueueBlingOrderSyncUseCase);
registerSingleton(DEPENDENCY_IDENTIFIERS.PROCESS_NEXT_BLING_ORDER_SYNC_USE_CASE, ProcessNextBlingOrderSyncUseCase);
registerSingleton(DEPENDENCY_IDENTIFIERS.PROCESS_BLING_ORDER_SYNC_BATCH_USE_CASE, ProcessBlingOrderSyncBatchUseCase);
registerSingleton(
	DEPENDENCY_IDENTIFIERS.RESOLVE_SHIPPING_RATE_FOR_CHECKOUT_USE_CASE,
	ResolveShippingRateForCheckoutUseCase
);
registerSingleton(
	DEPENDENCY_IDENTIFIERS.GET_VALID_MELHOR_ENVIO_ACCESS_TOKEN_USE_CASE,
	GetValidMelhorEnvioAccessTokenUseCase
);
registerSingleton(
	DEPENDENCY_IDENTIFIERS.CREATE_AFFILIATE_COMMISSION_FOR_ORDER_USE_CASE,
	CreateAffiliateCommissionForOrderUseCase
);
registerSingleton(
	DEPENDENCY_IDENTIFIERS.CANCEL_AFFILIATE_COMMISSION_BY_ORDER_USE_CASE,
	CancelAffiliateCommissionByOrderUseCase
);
registerSingleton(DEPENDENCY_IDENTIFIERS.ADMIN_ORDER_QUERY_REPOSITORY, PrismaAdminOrderQueryRepository);

// Policies
registerSingleton(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_SERVICE, AuthorizationService);
registerSingleton(DEPENDENCY_IDENTIFIERS.CART_AUTHORIZATION_REPOSITORY, PrismaCartAuthorizationRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.ORDER_AUTHORIZATION_REPOSITORY, PrismaOrderAuthorizationRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.ADDRESS_AUTHORIZATION_REPOSITORY, PrismaAddressAuthorizationRepository);
registerSingleton(DEPENDENCY_IDENTIFIERS.AFFILIATE_AUTHORIZATION_REPOSITORY, PrismaAffiliateAuthorizationRepository);

// Policies (Inject All) Aqui que entra a ideia de plugins: Todos as policies vão ser marcadas com o token de AUTHORIZATION_POLICY
registerSingleton(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_POLICY, UserSelfAccessPolicy);
registerSingleton(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_POLICY, CartOwnershipPolicy);
registerSingleton(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_POLICY, OrderOwnershipPolicy);
registerSingleton(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_POLICY, AddressOwnershipPolicy);
registerSingleton(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_POLICY, AffiliateOwnershipPolicy);
