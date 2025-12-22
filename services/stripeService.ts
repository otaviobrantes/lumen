import { supabase } from './supabase';

const STRIPE_PUBLIC_KEY = 'pk_live_51SgRlwRqqDCX3zPee0EpUPR9EBrgRodgWKkP8OYC9TW9wGi5WmZQfDoFWDitvKAbg84pgXPKyCZ3sTh5TrHhjI0g00HKsY0ZeH';

export const loadStripe = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    const key = STRIPE_PUBLIC_KEY.trim();
    if (!key || key.includes('SUA_CHAVE')) {
      reject(new Error('Configuração de chave pública ausente.'));
      return;
    }
    if ((window as any).Stripe) {
      resolve((window as any).Stripe(key));
    } else {
      const checkInterval = setInterval(() => {
        if ((window as any).Stripe) {
          clearInterval(checkInterval);
          resolve((window as any).Stripe(key));
        }
      }, 100);
      setTimeout(() => clearInterval(checkInterval), 5000);
    }
  });
};

export const startCheckout = async (priceId: string) => {
  try {
    const { data: { session: supabaseSession } } = await supabase.auth.getSession();
    const user = supabaseSession?.user;

    if (!user) {
      alert('Por favor, faça login para continuar.');
      window.location.hash = '/login';
      return;
    }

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
      const errObj = await error.context?.json().catch(() => ({}));
      throw new Error(errObj.error || error.message);
    }

    if (data?.error) throw new Error(data.error);

    // MÉTODO ROBUSTO: Redirecionamento direto pela URL gerada pelo servidor
    // Isso ignora conflitos de chave pública no frontend e resolve o erro 401.
    if (data?.url) {
      window.location.href = data.url;
    } else if (data?.sessionId) {
      // Fallback para o método antigo caso a URL não venha (por compatibilidade)
      const stripe = await loadStripe();
      const { error: stripeError } = await stripe.redirectToCheckout({ sessionId: data.sessionId });
      if (stripeError) throw stripeError;
    } else {
      throw new Error('Não foi possível obter a URL de pagamento do Stripe.');
    }

  } catch (err: any) {
    console.error('Falha no Checkout:', err);
    alert('Erro ao iniciar pagamento: ' + err.message);
  }
};