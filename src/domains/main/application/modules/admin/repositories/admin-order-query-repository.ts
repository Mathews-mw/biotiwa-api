import type { ICurrencyCode } from '@/core/types/currency-code';
import type { IOrderStatus } from '@/domains/main/models/entities/order';
import type { IPaymentStatus } from '@/domains/main/models/entities/payment';
import type { IPaginationParams, IPaginationResponse } from '@/core/interfaces/paginating-interfaces';

export interface IAdminOrderListItem {
	id: string;
	status: IOrderStatus;
	customer: {
		id: string;
		name: string | null;
		email: string;
	} | null;
	paymentStatus: IPaymentStatus | null;
	totalAmount: number;
	currency: ICurrencyCode;
	createdAt: Date;
	updatedAt?: Date | null;
}

export interface IListAdminOrdersInput extends IPaginationParams {
	search?: string;
	status?: IOrderStatus;
	paymentStatus?: IPaymentStatus;
	createdFrom?: Date;
	createdTo?: Date;
}

export interface IListAdminOrdersOutput {
	pagination: IPaginationResponse;
	items: IAdminOrderListItem[];
}

export abstract class IAdminOrderQueryRepository {
	abstract list(input: IListAdminOrdersInput): Promise<IListAdminOrdersOutput>;
}
