import type { IAffiliateStatus, IAffiliateType } from '@/domains/main/models/entities/affiliate';
import type { IPaginationParams, IPaginationResponse } from '@/core/interfaces/paginating-interfaces';

export interface IAdminAffiliateListItem {
	id: string;
	userId: string;
	userName: string | null;
	userEmail: string;
	type: IAffiliateType;
	status: IAffiliateStatus;
	createdAt: Date;
	updatedAt: Date | null;
}

export interface IListAdminAffiliatesInput extends IPaginationParams {
	search?: string;
	status?: IAffiliateStatus;
	type?: IAffiliateType;
}

export interface IListAdminAffiliatesOutput {
	pagination: IPaginationResponse;
	items: IAdminAffiliateListItem[];
}

export abstract class IAdminAffiliateQueryRepository {
	abstract list(input: IListAdminAffiliatesInput): Promise<IListAdminAffiliatesOutput>;
}
