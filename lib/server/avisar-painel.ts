// Coloque em: lib/server/avisar-painel.ts
// Só pode ser usado em código de servidor (rotas de API), nunca em componentes do navegador.

export type DadosPainel = {
  email: string;
  plano: "gratis" | "teste" | "avulso" | "mensal" | "anual";
  validade?: string; // "AAAA-MM-DD"; vazio no grátis e no avulso
  aceita_emails?: boolean; // só true se a pessoa marcou a caixinha de ofertas
  usou_pdf?: boolean;
};

export async function avisarPainel(dados: DadosPainel): Promise<void> {
  const url = process.env.PAINEL_URL;
  const chave = process.env.PAINEL_CHAVE;
  if (!url || !chave) return; // sem configuração, o app segue normalmente

  try {
    await fetch(`${url}/api/receber`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-chave-app": chave },
      body: JSON.stringify(dados),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // Painel fora do ar ou lento: ignora, o app não pode parar por isso.
  }
}
