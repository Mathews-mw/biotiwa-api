import type { ICurrencyCode } from '@/core/types/currency-code';
import { IOrderStatus } from '@/domains/main/models/entities/order';
import type { IPaymentStatus } from '@/domains/main/models/entities/payment';

export interface IAdminDashboardMoney {
	currency: ICurrencyCode;
	amount: number;
}

export interface IAdminDashboardRecentOrder {
	id: string;
	status: IOrderStatus;
	customer: {
		name: string | null;
		email: string;
	};
	paymentStatus: IPaymentStatus | null;
	totalAmount: number;
	currency: ICurrencyCode;
	createdAt: Date;
}

export interface IAdminDashboardResult {
	revenue: {
		values: IAdminDashboardMoney[];
		paidPayments: number;
	};
	orders: {
		created: number;
	};
	affiliates: {
		active: number;
		pending: number;
	};
	commissions: {
		pending: number;
		available: number;
		eligible: number;
		availableAmount: IAdminDashboardMoney[];
	};
	recentOrders: IAdminDashboardRecentOrder[];
}

export interface IGetAdminDashboardInput {
	from: Date;
	to: Date;
	now: Date;
	recentOrdersLimit: number;
}

export abstract class IAdminDashboardQueryRepository {
	abstract getDashboard(input: IGetAdminDashboardInput): Promise<IAdminDashboardResult>;
}
