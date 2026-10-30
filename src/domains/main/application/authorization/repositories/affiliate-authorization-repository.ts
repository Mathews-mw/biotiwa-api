export abstract class IAffiliateAuthorizationRepository {
	abstract belongsToUser(input: { affiliateId: string; userId: string }): Promise<boolean>;
}
