import { supabase } from './supabase';

// IMPORTANTE: Esta deve ser a "Chave publicável" do seu Dashboard Stripe (pk_live_...)
const STRIPE_PUBLIC_KEY = 'pk_live_51SgRlwRqqDCX3zPee0EpUPR9EBrgRodgWKkP8OYC9TW9wGi5WmZQfDoFWDitvKAbg84pgXPKyCZ3sTh5TrHhjI0g00HKsY0ZeH';

export const loadStripe = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    const key = STRIPE_PUBLIC_KEY.trim();
    
    if (!key || key.includes('SUA_CHAVE')) {
      reject(new Error('Chave pública do Stripe não configurada ou inválida.'));
      return;
    }

    if ((window as any).Stripe) {
      try {
        resolve((window as any).Stripe(key));
      } catch (e) {
        reject(e);
      }
    } else {
      const checkInterval = setInterval(() => {
        if ((window as any).Stripe) {
          clearInterval(checkInterval);
          try {
            resolve((window as any).Stripe(key));
          } catch (e) {
            reject(e);
          }
        }
      }, 100);
      
      setTimeout(() => {
        clearInterval(checkInterval);
        if (!(window as any).Stripe) {
          reject(new Error('Tempo esgotado ao carregar o SDK do Stripe. Verifique sua conexão.'));
        }
      }, 10000);
    }
  });
};

export const startCheckout = async (priceId: string) => {
  try {
    const stripe = await loadStripe();
    
    const { data: { session: supabaseSession } } = await supabase.auth.getSession();
    const user = supabaseSession?.user;

    if (!user) {
      alert('Por favor, faça login para continuar com a assinatura.');
      window.location.hash = '/login';
      return;
    }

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

    const { error: stripeError } = await stripe.redirectToCheckout({
      sessionId: data.sessionId,
    });

    if (stripeError) throw stripeError;

  } catch (err: any) {
    console.error('Erro de Checkout:', err);
    
    let detail = err.message;
    // Tradução e auxílio para o erro 401 que apareceu no console
    if (detail.includes('401') || detail.toLowerCase().includes('unauthorized')) {
      detail = 'Erro de Autorização (401). A Chave Pública (pk_live) no código não corresponde à conta da Chave Secreta no Supabase. Verifique se ambas são da mesma conta de Produção.';
    }

    alert('Não foi possível iniciar o pagamento.\n\nDetalhes: ' + detail);
  }
};
