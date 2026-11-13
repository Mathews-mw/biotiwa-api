import { inject, injectable } from 'tsyringe';

import type { ICurrencyCode } from '@/core/types/currency-code';
import type { IUserAuth } from '@/core/auth/models/user-auth-model';
import type { IPaginationParams } from '@/core/interfaces/paginating-interfaces';
import type { IAffiliateCommissionStatus } from '@/domains/main/models/entities/affiliate-commission';
import type {
	IAdminAffiliateCommissionQueryRepository,
	IListAdminAffiliateCommissionsOutput,
} from '../repositories/admin-affiliate-commission-query-repository';

import { success, type Outcome } from '@/core/outcome';
import { DEPENDENCY_IDENTIFIERS } from '@/shared/di/containers/dependency-identifiers';
import { AuthorizationService } from '@/domains/main/application/authorization/authorization-service';

interface IRequest extends IPaginationParams {
	actor: IUserAuth;
	search?: string;
	status?: IAffiliateCommissionStatus;
	currency?: ICurrencyCode;
	eligibleOnly?: boolean;
}

type Response = Outcome<never, IListAdminAffiliateCommissionsOutput>;

@injectable()
export class ListAdminAffiliateCommissionsUseCase {
	constructor(
		@inject(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_SERVICE)
		private readonly authorizationService: AuthorizationService,
		@inject(DEPENDENCY_IDENTIFIERS.ADMIN_AFFILIATE_COMMISSION_QUERY_REPOSITORY)
		private readonly queryRepository: IAdminAffiliateCommissionQueryRepository
	) {}

	async execute({
		actor,
		search,
		status,
		currency,
		eligibleOnly = false,
		page = 1,
		perPage = 20,
	}: IRequest): Promise<Response> {
		await this.authorizationService.authorize({
			user: actor,
			entity: 'AffiliateCommission',
			action: 'readAll',
		});

		const now = new Date();

		const result = await this.queryRepository.list({
			page,
			perPage,
			search,
			status,
			currency,
			eligibleOnly,
			now,
		});

		return success(result);
	}
}
