import { prisma } from '../../prisma';
import type { IAffiliateAuthorizationRepository } from '@/domains/main/application/authorization/repositories/affiliate-authorization-repository';

export class PrismaAffiliateAuthorizationRepository implements IAffiliateAuthorizationRepository {
	async belongsToUser(input: { affiliateId: string; userId: string }): Promise<boolean> {
		const affiliate = await prisma.affiliate.findFirst({
			where: {
				id: input.affiliateId,
				userId: input.userId,
			},

			select: {
				id: true,
			},
		});

		return Boolean(affiliate);
	}
}
