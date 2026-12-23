/* Elétrica Fácil · o tema escolhido em Aparência, posto antes da primeira pintura (5.18.0). O resto do código espera a
   página (defer); sem isto, quem usa o tema escuro num aparelho claro via a tela clara por um instante. A chave é a que o
   Kit grava (KitFacil.tema, em motor.js); sem escolha, vale o tema do aparelho. */
'use strict';
try {
  const t = (JSON.parse(localStorage.getItem('eletricafacil.pref')) || {}).tema;
  if (t === 'claro' || t === 'escuro') document.documentElement.setAttribute('data-theme', t === 'claro' ? 'light' : 'dark');
} catch { /* sem armazenamento: vale o tema do aparelho */ }
