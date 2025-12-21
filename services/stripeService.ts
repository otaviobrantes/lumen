
import { supabase } from './supabase';

const STRIPE_PUBLIC_KEY = 'pk_live_51SgQxrRqqDCX3zPee0EpUPR9EBrgRodgWKkP8OYC9TW9wGi5WmZQfDoFWDitvKAbg84pgXPKyCZ3sTh5TrHhjI0g00HKsY0ZeH';

export const loadStripe = (): Promise<any> => {
  return new Promise((resolve) => {
    if ((window as any).Stripe) {
      resolve((window as any).Stripe(STRIPE_PUBLIC_KEY));
    } else {
      const checkInterval = setInterval(() => {
        if ((window as any).Stripe) {
          clearInterval(checkInterval);
          resolve((window as any).Stripe(STRIPE_PUBLIC_KEY));
        }
      }, 100);
      setTimeout(() => clearInterval(checkInterval), 10000);
    }
  });
};

export const startCheckout = async (priceId: string) => {
  // Inicializa o Stripe no frontend
  const stripe = await loadStripe();
  
  if (!STRIPE_PUBLIC_KEY || STRIPE_PUBLIC_KEY.includes('SUA_CHAVE')) {
      alert('Erro: Chave pública do Stripe não configurada.');
      return;
  }

  const { data: { session: supabaseSession } } = await supabase.auth.getSession();
  const user = supabaseSession?.user;

  if (!user) {
    alert('Por favor, faça login para continuar com a assinatura.');
    window.location.hash = '/login';
    return;
  }

  try {
    // Chama a Edge Function para criar a sessão
    const { data, error } = await supabase.functions.invoke('create-checkout', {
      body: { 
        priceId,
        userId: user.id,
        email: user.email,
        returnUrl: window.location.origin + '/#/payment-success'
      }
    });

    if (error) {
        let msg = 'Erro na comunicação com o servidor.';
        try {
            const errorData = await error.context.json();
            msg = errorData.error || msg;
        } catch (e) {
            msg = error.message || msg;
        }
        throw new Error(msg);
    }

    if (data?.error) throw new Error(data.error);

    // Redireciona para o Checkout do Stripe
    const { error: stripeError } = await stripe.redirectToCheckout({
      sessionId: data.sessionId,
    });

    if (stripeError) throw stripeError;

  } catch (err: any) {
    console.error('Erro de Checkout:', err);
    alert('Não foi possível iniciar o pagamento.\n\n' + err.message);
  }
};
