import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
})

// Credit packages
export const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 100,
    price: 1000, // $10.00 in cents
    priceId: process.env.STRIPE_PRICE_ID_STARTER || '',
  },
  {
    id: 'professional',
    name: 'Professional Pack',
    credits: 500,
    price: 4500, // $45.00 in cents (10% discount)
    priceId: process.env.STRIPE_PRICE_ID_PROFESSIONAL || '',
  },
  {
    id: 'enterprise',
    name: 'Enterprise Pack',
    credits: 1000,
    price: 8000, // $80.00 in cents (20% discount)
    priceId: process.env.STRIPE_PRICE_ID_ENTERPRISE || '',
  },
]

export const CREDITS_PER_CHECK = parseInt(process.env.CREDITS_PER_CHECK || '10')
