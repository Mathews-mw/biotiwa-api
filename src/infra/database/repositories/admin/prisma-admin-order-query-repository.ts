import type { Prisma } from '@/generated/prisma/client';
import type {
	IAdminOrderQueryRepository,
	IListAdminOrdersInput,
	IListAdminOrdersOutput,
} from '@/domains/main/application/modules/admin/repositories/admin-order-query-repository';

import { prisma } from '../../prisma';

export class PrismaAdminOrderQueryRepository implements IAdminOrderQueryRepository {
	async list({
		search,
		status,
		paymentStatus,
		createdFrom,
		createdTo,
		page,
		perPage,
	}: IListAdminOrdersInput): Promise<IListAdminOrdersOutput> {
		const where: Prisma.OrderWhereInput = {
			...(status && {
				status,
			}),

			...(createdFrom || createdTo
				? {
						createdAt: {
							...(createdFrom && {
								gte: createdFrom,
							}),

							...(createdTo && {
								lte: createdTo,
							}),
						},
					}
				: {}),

			...(paymentStatus && {
				payments: {
					some: {
						status: paymentStatus,
					},
				},
			}),

			...(search && {
				OR: [
					{
						id: {
							contains: search,
							mode: 'insensitive',
						},
					},

					{
						orderCustomer: {
							email: {
								contains: search,
								mode: 'insensitive',
							},
						},
					},
				],
			}),
		};

		const isPerPageNumber = typeof perPage === 'number';

		const [orders, count] = await Promise.all([
			prisma.order.findMany({
				where,
				orderBy: {
					createdAt: 'desc',
				},
				take: isPerPageNumber ? perPage : undefined,
				skip: isPerPageNumber ? (page - 1) * perPage : undefined,
				select: {
					id: true,
					status: true,
					totalAmount: true,
					currency: true,
					createdAt: true,
					updatedAt: true,
					orderCustomer: {
						select: {
							id: true,
							name: true,
							email: true,
						},
					},
					payments: {
						orderBy: {
							createdAt: 'desc',
						},
						take: 1,
						select: {
							status: true,
						},
					},
				},
			}),

			prisma.order.count({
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
			items: orders.map((order) => ({
				id: order.id,
				status: order.status,
				customer: order.orderCustomer
					? {
							id: order.orderCustomer.id,
							name: order.orderCustomer.name ?? null,
							email: order.orderCustomer.email,
						}
					: null,
				paymentStatus: order.payments[0]?.status ?? null,
				totalAmount: order.totalAmount,
				currency: order.currency,
				createdAt: order.createdAt,
				updatedAt: order.updatedAt,
			})),
		};
	}
}
