import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { CreditCard, Shield, LogOut, Loader } from 'lucide-react';
import { startCheckout } from '../services/stripeService';
import { STRIPE_PRICES } from '../constants';

export const Profile: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  
  const handlePlanAction = async () => {
    setIsProcessing(true);
    try {
        await startCheckout(STRIPE_PRICES.FAMILY_PREMIUM);
    } catch (error) {
        console.error(error);
    } finally {
        setIsProcessing(false);
    }
  };

  const userString = localStorage.getItem('lumen_user');
  const user = userString ? JSON.parse(userString) : { name: 'Usuário', email: '', role: 'USER', subscription: 'INACTIVE' };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-28 px-4 max-w-4xl mx-auto pb-20">
        
        <h1 className="text-3xl font-bold text-white mb-8 border-b border-slate-800 pb-4">Configurações da Conta</h1>

        <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1 space-y-2">
                <div className="flex items-center space-x-4 mb-6 p-4 bg-slate-900 rounded-lg">
                    <div className="w-12 h-12 bg-amber-600 rounded flex items-center justify-center text-xl font-bold">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p className="font-bold text-white truncate max-w-[150px]">{user.name}</p>
                        <p className="text-xs text-gray-400">Plano Ativo</p>
                    </div>
                </div>
                <button className="w-full text-left px-4 py-3 rounded bg-slate-800 text-white font-medium border-l-4 border-amber-500">Assinatura</button>
                <button className="w-full text-left px-4 py-3 rounded hover:bg-slate-800 text-gray-400 hover:text-white transition-colors">Segurança</button>
            </div>

            <div className="md:col-span-2 space-y-6">
                <section className="bg-slate-900 rounded-xl p-6 border border-slate-800">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <Shield className="w-5 h-5 text-amber-500" /> Plano Atual
                            </h2>
                            <p className="text-gray-400 text-sm mt-1">Gerencie sua assinatura</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-bold border ${user.subscription === 'ACTIVE' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20'}`}>
                            {user.subscription === 'ACTIVE' ? 'Premium Ativo' : 'Inativo'}
                        </span>
                    </div>
                    
                    <div className="bg-slate-950 p-4 rounded-lg mb-6 border border-slate-800 flex justify-between items-center">
                         <div>
                            <p className="font-bold text-white">Lumen Mensal</p>
                            <p className="text-sm text-gray-500">Cobrança mensal recorrente</p>
                         </div>
                         <p className="font-bold text-white">R$ 1,99/mês</p>
                    </div>

                    <div className="flex gap-4">
                        <Button variant="outline" size="sm" className="text-red-400 border-red-900 hover:border-red-500 hover:bg-red-500/10">Cancelar</Button>
                        <Button 
                            variant="secondary" 
                            size="sm" 
                            onClick={handlePlanAction}
                            disabled={isProcessing}
                        >
                            {isProcessing ? <Loader className="w-4 h-4 animate-spin" /> : 'Mudar Plano'}
                        </Button>
                    </div>
                </section>

                <section className="bg-slate-900 rounded-xl p-6 border border-slate-800">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-gray-400" /> Forma de Pagamento
                            </h2>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="bg-white px-2 py-1 rounded text-slate-900 font-bold text-xs">STRIPE</div>
                        <p className="text-gray-300">Pagamento Processado com Segurança</p>
                    </div>
                </section>

                <div className="pt-4 border-t border-slate-800">
                    <button className="flex items-center text-gray-400 hover:text-white transition-colors">
                        <LogOut className="w-5 h-5 mr-2" /> Sair de todos os dispositivos
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};