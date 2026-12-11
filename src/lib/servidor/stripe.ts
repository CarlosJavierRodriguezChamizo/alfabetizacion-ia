import Stripe from 'stripe';
import { env } from './http.js';
export const stripe = () => new Stripe(env('STRIPE_SECRET_KEY'), { httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 2 });
