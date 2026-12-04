import type {
	IAdminAffiliateCommissionQueryRepository,
	IListAdminAffiliateCommissionsInput,
	IListAdminAffiliateCommissionsOutput,
} from '@/domains/main/application/modules/admin/repositories/admin-affiliate-commission-query-repository';

import { prisma } from '../../prisma';
import { Prisma } from '@/generated/prisma/client';

export class PrismaAdminAffiliateCommissionQueryRepository implements IAdminAffiliateCommissionQueryRepository {
	async list({
		page,
		perPage,
		status,
		currency,
		eligibleOnly,
		now,
	}: IListAdminAffiliateCommissionsInput): Promise<IListAdminAffiliateCommissionsOutput> {
		const where: Prisma.AffiliateCommissionWhereInput = {
			...(status && {
				status,
			}),
			...(currency && {
				currency,
			}),
			...(eligibleOnly && {
				status: 'PENDING',
				availableAt: {
					not: null,
					lte: now,
				},
			}),
		};

		const isPerPageNumber = typeof perPage === 'number';

		const [commissions, count] = await Promise.all([
			prisma.affiliateCommission.findMany({
				where,
				orderBy: {
					createdAt: 'desc',
				},
				take: isPerPageNumber ? perPage : undefined,
				skip: isPerPageNumber ? (page - 1) * perPage : undefined,
				select: {
					id: true,
					affiliateId: true,
					orderId: true,
					promotionCode: true,
					commissionBaseAmount: true,
					commissionRate: true,
					commissionAmount: true,
					currency: true,
					status: true,
					availableAt: true,
					paidAt: true,
					canceledAt: true,
					createdAt: true,
					affiliate: {
						select: {
							user: {
								select: {
									name: true,
									email: true,
								},
							},
						},
					},
				},
			}),

			prisma.affiliateCommission.count({
				where,
			}),
		]);

		let _perPage = isPerPageNumber ? perPage : 10;

		if (perPage === 'all') {
			_perPage = count;
		}

		const totalPages = Math.ceil(count / _perPage);

		const pagination = {
			page,
			perPage: _perPage,
			totalPages,
			totalOccurrences: count,
		};

		return {
			pagination,
			items: commissions.map((commission) => ({
				id: commission.id,
				affiliateId: commission.affiliateId,
				affiliateName: commission.affiliate.user.name,
				affiliateEmail: commission.affiliate.user.email,
				orderId: commission.orderId,
				promotionCode: commission.promotionCode,
				commissionBaseAmount: commission.commissionBaseAmount,
				commissionRate: commission.commissionRate,
				commissionAmount: commission.commissionAmount,
				currency: commission.currency,
				status: commission.status,
				availableAt: commission.availableAt,
				paidAt: commission.paidAt,
				canceledAt: commission.canceledAt,
				createdAt: commission.createdAt,
				eligibleForRelease:
					commission.status === 'PENDING' && commission.availableAt !== null && commission.availableAt <= now,
			})),
		};
	}
}
