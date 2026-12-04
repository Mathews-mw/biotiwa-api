import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';

import { authMiddleware } from '../middlewares/auth-middleware';
import { verifyUserPermissions } from '../middlewares/permission-middleware';
import { listAdminOrdersResponseSchema } from '../schemas/admin/list-admin-orders-schema';
import { getAdminDashboardResponseSchema } from '../schemas/admin/get-admin-dashboard-schema';
import { listAdminOrdersController } from '../controllers/admin/list-admin-orders-controller';
import { getAdminDashboardController } from '../controllers/admin/get-admin-dashboard-controller';
import { listAdminAffiliatesResponseSchema } from '../schemas/admin/list-admin-affiliates-schema';
import { listAdminAffiliatesController } from '../controllers/admin/list-admin-affiliates-controller';
import { getAdminAffiliateDetailsResponseSchema } from '../schemas/admin/get-admin-affiliate-details-schema';
import { approvalAffiliateRegistrationSchema } from '../schemas/admin/approval-affiliate-registration-schema';
import { getAdminAffiliateDetailsController } from '../controllers/admin/get-admin-affiliate-details-controller';
import { listAdminAffiliateCommissionsResponseSchema } from '../schemas/admin/list-admin-affiliate-commissions-schema';
import { approvalAffiliateRegistrationController } from '../controllers/admin/approval-affiliate-registration-controller';
import { listAdminAffiliateCommissionsController } from '../controllers/admin/list-admin-affiliate-commissions-controller';
import { releaseEligibleAffiliateCommissionsSchema } from '../schemas/admin/release-eligible-affiliate-commissions-schema';
import { releaseEligibleAffiliateCommissionsController } from '../controllers/admin/release-eligible-affiliate-commissions-controller';

export async function adminRoutes(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().patch(
		'/affiliates/:affiliateId/approval',
		{
			preHandler: [authMiddleware, verifyUserPermissions('Affiliate', 'approval')],
			schema: approvalAffiliateRegistrationSchema,
		},
		approvalAffiliateRegistrationController
	);

	app.withTypeProvider<ZodTypeProvider>().post(
		'/affiliates/commissions/release-eligible',
		{
			preHandler: [authMiddleware, verifyUserPermissions('AffiliateCommission', 'release')],
			schema: releaseEligibleAffiliateCommissionsSchema,
		},
		releaseEligibleAffiliateCommissionsController
	);

	app.withTypeProvider<ZodTypeProvider>().get(
		'/dashboard',
		{
			preHandler: [authMiddleware, verifyUserPermissions('Order', 'readAll')],
			schema: getAdminDashboardResponseSchema,
		},
		getAdminDashboardController
	);

	app.withTypeProvider<ZodTypeProvider>().get(
		'/orders',
		{
			preHandler: [authMiddleware, verifyUserPermissions('Order', 'readAll')],
			schema: listAdminOrdersResponseSchema,
		},
		listAdminOrdersController
	);

	app.withTypeProvider<ZodTypeProvider>().get(
		'/affiliates',
		{
			preHandler: [authMiddleware, verifyUserPermissions('Affiliate', 'readAll')],
			schema: listAdminAffiliatesResponseSchema,
		},
		listAdminAffiliatesController
	);

	app.withTypeProvider<ZodTypeProvider>().get(
		'/affiliates/:affiliateId/details',
		{
			preHandler: [authMiddleware, verifyUserPermissions('Affiliate', 'readAll')],
			schema: getAdminAffiliateDetailsResponseSchema,
		},
		getAdminAffiliateDetailsController
	);

	app.withTypeProvider<ZodTypeProvider>().get(
		'/affiliates/commissions',
		{
			preHandler: [authMiddleware, verifyUserPermissions('AffiliateCommission', 'readAll')],
			schema: listAdminAffiliateCommissionsResponseSchema,
		},
		listAdminAffiliateCommissionsController
	);
}
