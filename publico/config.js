// Fazenda Boa: ligação com o Supabase (modo online fora do Claude).
// Pegue os dois valores no Supabase em Project Settings > API (ou Data API):
//   url = "Project URL"   key = chave "anon" / "publishable" (é pública, pode ficar aqui)
// Enquanto estiver vazio, o jogo funciona no modo offline.
window.FAZENDA_ONLINE = {
  url: '',
  key: ''
};
