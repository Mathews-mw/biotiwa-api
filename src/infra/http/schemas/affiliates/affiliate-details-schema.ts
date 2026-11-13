import { z } from 'zod';

import { userSchema } from '../user/user-schema';
import { affiliateSchema } from './affiliate-schema';

export const affiliateDetailsSchema = affiliateSchema.extend({
	user: userSchema,
});

export type IAffiliateDetailsResponseSchema = z.infer<typeof affiliateDetailsSchema>;
