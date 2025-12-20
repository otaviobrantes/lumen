
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

console.log("Lumen: Inicializando sistema...");

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error("Lumen Erro: Elemento #root não encontrado no DOM.");
} else {
  try {
    const root = createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    console.log("Lumen: Renderização disparada com sucesso.");
  } catch (err) {
    console.error("Lumen Erro Crítico na Renderização:", err);
  }
}
