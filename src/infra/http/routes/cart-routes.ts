import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';

import { authMiddleware } from '../middlewares/auth-middleware';
import { clearCartSchema } from '../schemas/cart/clear-cart-schema';
import { addCartItemSchema } from '../schemas/cart/add-cart-item-schema';
import { getActiveCartSchema } from '../schemas/cart/get-active-cart-schema';
import { verifyUserPermissions } from '../middlewares/permission-middleware';
import { removeCartItemSchema } from '../schemas/cart/remove-cart-item-schema';
import { clearCartController } from '../controllers/carts/clear-cart-controller';
import { addCartItemController } from '../controllers/carts/add-cart-item-controller';
import { getActiveCartController } from '../controllers/carts/get-active-cart-controller';
import { removeCartItemController } from '../controllers/carts/remove-cart-item-controller';
import { updateCartItemQuantitySchema } from '../schemas/cart/update-cart-item-quantity-schema';
import { updateCartItemQuantityController } from '../controllers/carts/update-cart-item-quantity-controller';

export async function cartRoutes(app: FastifyInstance) {
	app
		.withTypeProvider<ZodTypeProvider>()
		.post(
			'/item/add',
			{ preHandler: [authMiddleware, verifyUserPermissions('CartItem', 'update')], schema: addCartItemSchema },
			addCartItemController
		);

	app.withTypeProvider<ZodTypeProvider>().patch(
		'/item/:cartItemId/quantity',
		{
			preHandler: [authMiddleware, verifyUserPermissions('CartItem', 'update')],
			schema: updateCartItemQuantitySchema,
		},
		updateCartItemQuantityController
	);

	app
		.withTypeProvider<ZodTypeProvider>()
		.delete(
			'/clear',
			{ preHandler: [authMiddleware, verifyUserPermissions('CartItem', 'delete')], schema: clearCartSchema },
			clearCartController
		);
	app
		.withTypeProvider<ZodTypeProvider>()
		.delete(
			'/item/:cartItemId/remove',
			{ preHandler: [authMiddleware, verifyUserPermissions('CartItem', 'delete')], schema: removeCartItemSchema },
			removeCartItemController
		);

	app
		.withTypeProvider<ZodTypeProvider>()
		.get(
			'/active',
			{ preHandler: [authMiddleware, verifyUserPermissions('Cart', 'read')], schema: getActiveCartSchema },
			getActiveCartController
		);
}
