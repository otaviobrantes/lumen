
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
      // Timeout após 10 segundos
      setTimeout(() => clearInterval(checkInterval), 10000);
    }
  });
};

export const startCheckout = async (priceId: string) => {
  const stripe = await loadStripe();
  
  if (!STRIPE_PUBLIC_KEY || STRIPE_PUBLIC_KEY.includes('SUA_CHAVE')) {
      alert('Configure a Publishable Key no stripeService.ts');
      return;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    alert('Você precisa estar logado para assinar.');
    window.location.hash = '/login';
    return;
  }

  try {
    // Chamada para a Edge Function
    const { data, error } = await supabase.functions.invoke('create-checkout', {
      body: { 
        priceId,
        userId: user.id,
        email: user.email,
        returnUrl: window.location.origin + '/#/payment-success'
      }
    });

    if (error) throw error;
    if (data?.error) throw new Error(data.error);

    const { error: stripeError } = await stripe.redirectToCheckout({
      sessionId: data.sessionId,
    });

    if (stripeError) throw stripeError;

  } catch (err: any) {
    console.error('Erro no checkout:', err);
    alert('Erro ao iniciar pagamento: ' + err.message);
  }
};
