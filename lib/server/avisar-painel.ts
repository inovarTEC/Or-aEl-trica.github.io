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
  const url = process.env.PAINEL_URL?.trim().replace(/\/+$/, "");
  const chave = process.env.PAINEL_CHAVE?.trim();
  if (!url || !chave) {
    console.error("[painel] PAINEL_URL ou PAINEL_CHAVE não está configurada neste deploy");
    return; // o app segue normalmente
  }

  try {
    const r = await fetch(`${url}/api/receber`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-chave-app": chave },
      body: JSON.stringify(dados),
      signal: AbortSignal.timeout(3000),
    });
    if (r.ok) console.log("[painel] aviso enviado");
    else console.error("[painel] o painel recusou o aviso:", r.status, await r.text().catch(() => ""));
  } catch (e) {
    // Painel fora do ar ou lento: registra no log e segue, o app não pode parar por isso.
    console.error("[painel] falha ao enviar:", e);
  }
}
