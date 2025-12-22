
// Fix: Declare Deno global for TypeScript compatibility in the Edge Function environment
declare const Deno: any;

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import Stripe from "https://esm.sh/stripe@14.16.0?target=deno"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // Declare body here so it's accessible in the catch block for error reporting
  let body: any = null;

  try {
    const STRIPE_SECRET_KEY = Deno.env.get('STRIPE_SECRET_KEY')
    
    if (!STRIPE_SECRET_KEY) {
      console.error('ERRO CRÍTICO: STRIPE_SECRET_KEY não encontrada.')
      return new Response(
        JSON.stringify({ error: 'Configuração do servidor incompleta: STRIPE_SECRET_KEY não definida no Supabase.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    const stripe = new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    })

    body = await req.json()
    const { priceId, userId, email, returnUrl } = body

    if (!priceId || !userId || !email) {
      return new Response(
        JSON.stringify({ error: 'Parâmetros insuficientes para o checkout.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    const session = await stripe.checkout.sessions.create({
      customer_email: email,
      line_items: [{ price: priceId, quantity: 1 }],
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
    console.error('Erro Stripe:', error.message)
    // Se o erro for "No such price", enviamos uma mensagem mais didática
    const message = error.message.includes('No such price') 
        ? `O Stripe não encontrou o preço '${body?.priceId}'. Verifique se a STRIPE_SECRET_KEY configurada no Supabase é de PRODUÇÃO (sk_live) e pertence à conta correta.`
        : error.message;

    return new Response(
      JSON.stringify({ error: message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
