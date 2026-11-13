import { z } from 'zod';
import { productSchema } from './product-schema';
import { productShippingProfileSchema } from './product-shipping-profile-schema';

export const productDetailsSchema = productSchema.extend({
	id: z.string(),
	productShippingProfile: productShippingProfileSchema.nullable().optional(),
});

export type IProductDetailsResponseSchema = z.infer<typeof productDetailsSchema>;
