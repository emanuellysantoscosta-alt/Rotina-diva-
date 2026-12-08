# 🍯 Planner Pooh

Planner semanal (faculdade, estágio NPJ, trabalho e treino) que substitui a planilha
`planner_faculdade_estagio_treino_pooh.xlsx`. Next.js (App Router) + TypeScript + Tailwind + Lucide.
Tudo fica salvo no próprio aparelho (`localStorage`), com Exportar/Importar backup em JSON e Reset.

## Rodar no computador

Precisa do [Node.js 20+](https://nodejs.org).

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Para abrir no celular na mesma rede Wi-Fi, use
`npm run dev -- -H 0.0.0.0` e acesse `http://IP-DO-COMPUTADOR:3000`.

## Publicar grátis (GitHub Pages)

1. Suba esta pasta para um repositório no GitHub (branch `main`).
2. No repositório: **Settings → Pages → Source: GitHub Actions**.
3. A cada push, o workflow `.github/workflows/pages.yml` publica em
   `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

No celular, abra o link e use “Adicionar à tela inicial” para virar um app.

> GitHub Pages grátis exige repositório público. Para manter privado, importe o repositório no
> [Vercel](https://vercel.com/new) (grátis), sem mudar nada no código.

## Abas

1. **Painel** – saudação, cards de NPJ, prazos (7/30 dias + 3 mais urgentes), treino da semana e blocos de hoje.
2. **Grade Semanal** – tabela (semana) e lista (por dia), células editáveis com cores por categoria, faixas de horário editáveis.
3. **Estágio NPJ** – metas e saldo inicial editáveis, lançamentos com filtros, avisos (mín 1h, máx 6h, dia de aula).
4. **Provas e Entregas** – dias restantes e status automáticos (🔴 0–3, 🟡 4–7, 🟢 8+, ✅ concluído), filtros.
5. **Treino** – check-in de 1 toque (academia, cardio, alongamento), registro completo, meta semanal (seg-sex) e histórico por semana.
6. **Cuidados** – check diário de remédio (com dias seguidos), rotinas de skincare e cabelo com passos e dias da semana, e consultas (marcadas e “preciso marcar”).

## Dados

- Chave no navegador: `planner-pooh:data:v1` (tema: `planner-pooh:theme`).
- O código não traz dados pessoais: o app começa vazio. Na primeira vez, abra ⚙️ → **Importar arquivo .json**
  e escolha o arquivo de dados iniciais (ou qualquer backup). O primeiro backup importado em cada aparelho
  vira os “dados iniciais” do botão **Resetar**.
- Estrutura padrão (vazia) em `src/lib/defaults.ts`.
- Links de 1 toque: `#importar=<json base64url>` substitui tudo; `#adicionar=<json base64url>` só acrescenta (rotinas por id, consultas, eventos). O trecho depois do `#` não vai para o servidor.
- `npm run build:single` gera `single-file.html` (versão de arquivo único usada no link de teste).
