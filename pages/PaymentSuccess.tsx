
// Import React explicitly to allow usage of React.FC and other namespace features
import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { CheckCircle, Play, ArrowRight, Loader } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';

export const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
        const userStr = localStorage.getItem('lumen_user');
        if (!userStr) {
            navigate('/login');
            return;
        }

        const user = JSON.parse(userStr);
        
        // Tenta verificar até 5 vezes se o status mudou (webhook pode demorar alguns ms)
        for (let i = 0; i < 5; i++) {
            const { data } = await supabase
                .from('profiles')
                .select('subscription_status')
                .eq('id', user.id)
                .single();

            if (data?.subscription_status === 'ACTIVE') {
                user.subscription = 'ACTIVE';
                localStorage.setItem('lumen_user', JSON.stringify(user));
                break;
            }
            // Espera 1.5s antes da próxima tentativa
            await new Promise(r => setTimeout(r, 1500));
        }
        setVerifying(false);
    };
    
    checkStatus();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <Navbar />
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-500" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Assinatura Confirmada!</h1>
        <p className="text-gray-400 mb-8">
          Seja bem-vindo à família Lumen Premium. Todo o catálogo de histórias bíblicas e conteúdos exclusivos já está liberado para você.
        </p>
        
        <div className="space-y-4">
            <button 
                onClick={() => navigate('/')}
                disabled={verifying}
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
                {verifying ? (
                    <><Loader className="w-5 h-5 animate-spin" /> Verificando...</>
                ) : (
                    <><Play className="w-5 h-5 fill-current" /> Começar a Assistir</>
                )}
            </button>
            {!verifying && (
                <Link to="/profile" className="text-gray-500 hover:text-white text-sm flex items-center justify-center gap-1 transition-colors">
                    Ver detalhes da conta <ArrowRight className="w-4 h-4" />
                </Link>
            )}
        </div>
      </div>
    </div>
  );
};
