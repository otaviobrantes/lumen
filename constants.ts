
import { Video, Activity } from './types';

// CONFIGURAÇÃO DA STRIPE
// O ID exato fornecido para corrigir o erro "No such price":
export const STRIPE_PRICES = {
  PREMIUM_MONTHLY: 'price_1SgRlwRqqDCX3zPeiOf6S3OY', 
  FAMILY_PREMIUM: 'price_1SgRlwRqqDCX3zPeiOf6S3OY', 
};

export const MOCK_VIDEOS: Video[] = [
  {
    id: '1',
    title: 'A História de Moisés',
    description: 'Siga a jornada épica de fé e libertação enquanto Moisés lidera os israelitas para fora do Egito rumo à Terra Prometida. Uma narrativa sobre coragem, milagres e a busca pela liberdade.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?q=80&w=2788&auto=format&fit=crop',
    videoUrl: 'https://www.youtube.com/embed/adKk813m7Ts',
    duration: '23m',
    category: 'Histórias Bíblicas',
    isNew: true,
    isPremium: true,
  },
  {
    id: '2',
    title: 'Davi e Golias',
    description: 'Um jovem pastor enfrenta um guerreiro gigante armado apenas com uma funda e sua inabalável fé em Deus. O maior clássico sobre superar obstáculos impossíveis.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1535025639604-9a804c092faa?q=80&w=2000&auto=format&fit=crop',
    videoUrl: 'https://www.youtube.com/embed/7zL_vO7MvTI',
    duration: '25m',
    category: 'Infantil',
    progress: 45,
    isPremium: false,
  },
  {
    id: '3',
    title: 'O Nascimento de Jesus',
    description: 'A história do primeiro Natal. Maria, José e o milagre na manjedoura que mudou o curso da humanidade para sempre.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1512641406448-6574e777bec6?q=80&w=2574&auto=format&fit=crop',
    videoUrl: 'https://www.youtube.com/embed/QJg6JdaMhWw',
    duration: '27m',
    category: 'Filmes',
    isPremium: true,
  },
  {
    id: '4',
    title: 'Série: Atos dos Apóstolos',
    description: 'Uma animação visualmente rica explicando o livro de Atos e o início da Igreja Primitiva através de grandes jornadas missionárias.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1461360228754-6e81c478b882?q=80&w=2674&auto=format&fit=crop',
    videoUrl: 'https://www.youtube.com/embed/K4O0s10_J1g',
    duration: '15m',
    category: 'Estudos',
    isPremium: true,
  }
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'a1',
    title: 'Colorindo a Arca de Noé',
    type: 'COLORING',
    thumbnailUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=2671&auto=format&fit=crop',
    downloadUrl: '#',
    difficulty: 'Easy'
  },
  {
    id: 'a2',
    title: 'Caça-Palavras: 12 Discípulos',
    type: 'PUZZLE',
    thumbnailUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=2600&auto=format&fit=crop',
    downloadUrl: '#',
    difficulty: 'Medium'
  }
];

export const ADMIN_STATS = {
    totalUsers: 1250,
    activeSubs: 980,
    totalViews: 45200,
    storageUsed: '450GB',
    recentUploads: []
};
