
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
      console.error("ERRO: STRIPE_SECRET_KEY não encontrada nas variáveis de ambiente.")
      return new Response(
        JSON.stringify({ error: 'Configuração ausente: Chave secreta não encontrada no servidor.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    // DIAGNÓSTICO MASCARADO (Aparecerá nos logs do Supabase)
    const keyType = STRIPE_SECRET_KEY.startsWith('sk_live') ? "PRODUÇÃO (LIVE)" : "TESTE (TEST)";
    const maskedKey = STRIPE_SECRET_KEY.substring(0, 7) + "..." + STRIPE_SECRET_KEY.substring(STRIPE_SECRET_KEY.length - 4);
    console.log(`[DIAGNÓSTICO] Ambiente: ${keyType} | Chave: ${maskedKey}`);

    const stripe = new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    })

    const body = await req.json()
    const { priceId, userId, email, returnUrl } = body

    if (keyType === "TESTE (TEST)" && priceId.includes('SgRlW')) {
        console.warn("ALERTA: Você está tentando usar um Price ID de Produção com uma chave de Teste!");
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
    console.error('Stripe API Error:', error.message)
    
    let userMessage = error.message;
    if (error.message.includes('No such price')) {
        userMessage = `O Stripe não encontrou o preço '${error.message.split("'")[1]}'. Certifique-se de que a STRIPE_SECRET_KEY no Supabase é a de PRODUÇÃO (sk_live).`;
    }

    return new Response(
      JSON.stringify({ error: userMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
