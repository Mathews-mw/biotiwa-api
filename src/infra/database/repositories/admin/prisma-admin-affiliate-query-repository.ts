import type { Prisma } from '@/generated/prisma/client';
import type {
	IAdminAffiliateQueryRepository,
	IListAdminAffiliatesInput,
	IListAdminAffiliatesOutput,
} from '@/domains/main/application/modules/admin/repositories/admin-affiliate-query-repository';

import { prisma } from '../../prisma';

export class PrismaAdminAffiliateQueryRepository implements IAdminAffiliateQueryRepository {
	async list({ page, perPage, search, status, type }: IListAdminAffiliatesInput): Promise<IListAdminAffiliatesOutput> {
		const query: Prisma.AffiliateFindManyArgs = {
			where: {
				...(status && {
					status,
				}),
				...(type && {
					type,
				}),
				user: {
					name: {
						contains: search,
						mode: 'insensitive',
					},
				},
			},
		};

		const isPerPageNumber = typeof perPage === 'number';

		const [affiliates, count] = await Promise.all([
			prisma.affiliate.findMany({
				where: query.where,
				take: isPerPageNumber ? perPage : undefined,
				skip: isPerPageNumber ? (page - 1) * perPage : undefined,
				orderBy: {
					createdAt: 'desc',
				},
				select: {
					id: true,
					userId: true,
					type: true,
					status: true,
					createdAt: true,
					updatedAt: true,
					user: {
						select: {
							name: true,
							email: true,
						},
					},
				},
			}),

			prisma.affiliate.count({
				where: query.where,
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
			items: affiliates.map((affiliate) => ({
				id: affiliate.id,
				userId: affiliate.userId,
				userName: affiliate.user.name ?? null,
				userEmail: affiliate.user.email,
				type: affiliate.type,
				status: affiliate.status,
				createdAt: affiliate.createdAt,
				updatedAt: affiliate.updatedAt ?? null,
			})),
		};
	}
}
