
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

  try {
    const STRIPE_SECRET_KEY = Deno.env.get('STRIPE_SECRET_KEY')
    
    if (!STRIPE_SECRET_KEY) {
      console.error('ERRO CRÍTICO: STRIPE_SECRET_KEY não encontrada nas variáveis de ambiente do Supabase.')
      return new Response(
        JSON.stringify({ error: 'Configuração do servidor incompleta. A chave secreta do Stripe não foi definida.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    const stripe = new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    })

    const body = await req.json()
    const { priceId, userId, email, returnUrl } = body

    if (!priceId || !userId || !email) {
      return new Response(
        JSON.stringify({ error: 'Parâmetros insuficientes: priceId, userId e email são necessários.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    console.log(`Criando sessão de checkout para ${email} (ID: ${userId}) com o preço ${priceId}`)

    const session = await stripe.checkout.sessions.create({
      customer_email: email,
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: returnUrl,
      cancel_url: returnUrl,
      metadata: { userId },
      allow_promotion_codes: true,
    })

    console.log(`Sucesso! Sessão criada: ${session.id}`)

    return new Response(
      JSON.stringify({ sessionId: session.id }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error: any) {
    console.error('Erro ao processar checkout:', error.message)
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
