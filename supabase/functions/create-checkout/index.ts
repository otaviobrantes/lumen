
// Fix: Declare Deno global for TypeScript compatibility in the Edge Function environment
declare const Deno: any;

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import Stripe from "https://esm.sh/stripe@14.16.0?target=deno"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const STRIPE_SECRET_KEY = Deno.env.get('STRIPE_SECRET_KEY')
    
    if (!STRIPE_SECRET_KEY) {
      return new Response(
        JSON.stringify({ error: 'STRIPE_SECRET_KEY não configurada no Supabase.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    const stripe = new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    })

    const body = await req.json()
    const { priceId, userId, email, returnUrl } = body
    const cleanPriceId = priceId ? priceId.trim() : '';

    const session = await stripe.checkout.sessions.create({
      customer_email: email,
      line_items: [{ price: cleanPriceId, quantity: 1 }],
      mode: 'subscription',
      success_url: returnUrl,
      cancel_url: returnUrl,
      metadata: { userId },
      allow_promotion_codes: true,
    })

    return new Response(
      JSON.stringify({ sessionId: session.id }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error: any) {
    console.error('Stripe API Error:', error.message)
    
    let userMessage = error.message;
    // Captura o erro específico de preço não encontrado para orientar o usuário
    if (error.message.includes('No such price')) {
        const requestedPrice = error.message.match(/price_[a-zA-Z0-9]+/)?.[0] || 'solicitado';
        userMessage = `O Stripe não encontrou o preço '${requestedPrice}'. Certifique-se de que a STRIPE_SECRET_KEY no Supabase é a de PRODUÇÃO (sk_live).`;
    }

    return new Response(
      JSON.stringify({ error: userMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
