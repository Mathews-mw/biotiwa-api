import { inject, injectable } from 'tsyringe';
import { Outcome, success } from '@/core/outcome';

import type { IUserAuth } from '@/core/auth/models/user-auth-model';
import type {
	IAdminDashboardQueryRepository,
	IAdminDashboardResult,
} from '../repositories/admin-dashboard-query-repository';

import { AuthorizationService } from '../../../authorization/authorization-service';
import { DEPENDENCY_IDENTIFIERS } from '@/shared/di/containers/dependency-identifiers';

interface IRequest {
	actor: IUserAuth;
	days?: number;
}

type IResponse = Outcome<
	never,
	{
		dashboard: IAdminDashboardResult;
		period: {
			from: Date;
			to: Date;
			days: number;
		};
	}
>;

@injectable()
export class GetAdminDashboardUseCase {
	constructor(
		@inject(DEPENDENCY_IDENTIFIERS.AUTHORIZATION_SERVICE)
		private readonly authorizationService: AuthorizationService,
		@inject(DEPENDENCY_IDENTIFIERS.ADMIN_DASHBOARD_QUERY_REPOSITORY)
		private readonly dashboardQueryRepository: IAdminDashboardQueryRepository
	) {}

	async execute({ actor, days = 30 }: IRequest): Promise<IResponse> {
		await this.authorizationService.authorize({
			user: actor,
			entity: 'Order',
			action: 'readAll',
		});

		const to = new Date();
		const from = new Date(to);

		from.setUTCDate(from.getUTCDate() - days);

		const dashboard = await this.dashboardQueryRepository.getDashboard({
			from,
			to,
			now: to,
			recentOrdersLimit: 5,
		});

		return success({
			dashboard,
			period: {
				from,
				to,
				days,
			},
		});
	}
}
