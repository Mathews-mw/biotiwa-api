import type {
	IAdminDashboardQueryRepository,
	IAdminDashboardResult,
	IAdminDashboardMoney,
	IGetAdminDashboardInput,
} from '@/domains/main/application/modules/admin/repositories/admin-dashboard-query-repository';

import { prisma } from '../../prisma';

export class PrismaAdminDashboardQueryRepository implements IAdminDashboardQueryRepository {
	async getDashboard({ from, to, now, recentOrdersLimit }: IGetAdminDashboardInput): Promise<IAdminDashboardResult> {
		const [
			revenue,
			ordersCreated,
			activeAffiliates,
			pendingAffiliates,
			pendingCommissions,
			availableCommissions,
			eligibleCommissions,
			availableCommissionAmounts,
			recentOrders,
		] = await Promise.all([
			this.getRevenue(from, to),

			prisma.order.count({
				where: {
					createdAt: {
						gte: from,
						lte: to,
					},
				},
			}),

			prisma.affiliate.count({
				where: {
					status: 'ACTIVE',
				},
			}),

			prisma.affiliate.count({
				where: {
					status: 'PENDING',
				},
			}),

			prisma.affiliateCommission.count({
				where: {
					status: 'PENDING',
				},
			}),

			prisma.affiliateCommission.count({
				where: {
					status: 'AVAILABLE',
				},
			}),

			prisma.affiliateCommission.count({
				where: {
					status: 'PENDING',
					availableAt: {
						not: null,
						lte: now,
					},
				},
			}),

			this.getAvailableCommissionAmounts(),

			this.getRecentOrders(recentOrdersLimit),
		]);

		return {
			revenue,
			orders: {
				created: ordersCreated,
			},
			affiliates: {
				active: activeAffiliates,
				pending: pendingAffiliates,
			},
			commissions: {
				pending: pendingCommissions,
				available: availableCommissions,
				eligible: eligibleCommissions,
				availableAmount: availableCommissionAmounts,
			},
			recentOrders,
		};
	}

	private async getRevenue(from: Date, to: Date) {
		const payments = await prisma.payment.groupBy({
			by: ['currency'],
			where: {
				status: 'PAID',
				createdAt: {
					gte: from,
					lte: to,
				},
			},
			_sum: {
				amount: true,
			},
			_count: {
				_all: true,
			},
		});

		return {
			values: payments.map((payment) => ({
				currency: payment.currency,
				amount: payment._sum.amount ?? 0,
			})),
			paidPayments: payments.reduce((total, payment) => total + payment._count._all, 0),
		};
	}

	private async getAvailableCommissionAmounts(): Promise<IAdminDashboardMoney[]> {
		const commissions = await prisma.affiliateCommission.groupBy({
			by: ['currency'],
			where: {
				status: 'AVAILABLE',
			},
			_sum: {
				commissionAmount: true,
			},
		});

		return commissions.map((commission) => ({
			currency: commission.currency,
			amount: commission._sum.commissionAmount ?? 0,
		}));
	}

	private async getRecentOrders(limit: number) {
		const orders = await prisma.order.findMany({
			take: limit,
			orderBy: {
				createdAt: 'desc',
			},
			select: {
				id: true,
				status: true,
				totalAmount: true,
				currency: true,
				createdAt: true,
				orderCustomer: {
					select: {
						name: true,
						email: true,
					},
				},
				payments: {
					take: 1,
					orderBy: {
						createdAt: 'desc',
					},
					select: {
						status: true,
					},
				},
			},
		});

		return orders.map((order) => ({
			id: order.id,
			status: order.status,
			customer: {
				name: order.orderCustomer?.name ?? null,
				email: order.orderCustomer?.email ?? '',
			},
			paymentStatus: order.payments[0]?.status ?? null,
			totalAmount: order.totalAmount,
			currency: order.currency,
			createdAt: order.createdAt,
		}));
	}
}
