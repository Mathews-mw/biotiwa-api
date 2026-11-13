import type { ICurrencyCode } from '@/core/types/currency-code';
import type { IPaginationParams, IPaginationResponse } from '@/core/interfaces/paginating-interfaces';
import type { IAffiliateCommissionStatus } from '@/domains/main/models/entities/affiliate-commission';

export interface IAdminAffiliateCommissionListItem {
	id: string;
	affiliateId: string;
	affiliateName: string | null;
	affiliateEmail: string;
	orderId: string;
	promotionCode: string;
	commissionBaseAmount: number;
	commissionRate: number;
	commissionAmount: number;
	currency: ICurrencyCode;
	status: IAffiliateCommissionStatus;
	availableAt: Date | null;
	paidAt: Date | null;
	canceledAt: Date | null;
	createdAt: Date;
	eligibleForRelease: boolean;
}

export interface IListAdminAffiliateCommissionsInput extends IPaginationParams {
	search?: string;
	status?: IAffiliateCommissionStatus;
	currency?: ICurrencyCode;
	eligibleOnly?: boolean;
	now: Date;
}

export interface IListAdminAffiliateCommissionsOutput {
	pagination: IPaginationResponse;
	items: IAdminAffiliateCommissionListItem[];
}

export abstract class IAdminAffiliateCommissionQueryRepository {
	abstract list(input: IListAdminAffiliateCommissionsInput): Promise<IListAdminAffiliateCommissionsOutput>;
}
