# Estoque TI V2 — laboratório

Frontend experimental inspirado no aplicativo V1 da Cerâmica Carmelo Fior, preservando a experiência visual enquanto adiciona foto única por equipamento, QR Code individual e consulta dinâmica ao estoque.

## Isolamento
- Supabase separado, exclusivamente para homologação.
- Massa de dados e fotos fictícias.
- Nenhuma chave ou dado de produção.
- V1 permanece independente.

## Executar
```bash
npm install
npm run dev
npm test
npm run build
```

## Variáveis do Supabase de laboratório
Configurar somente na Netlify de homologação:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Sem essas variáveis, o frontend deve operar em modo demonstrativo local. Nunca informar aqui credenciais do Supabase da V1.

## Publicação
- Build: `npm run build`
- Diretório: `dist`
- Branch: `feat/v2-foto-qr-ficha-dinamica`

Ver `docs/PLANO_HOMOLOGACAO.md`.

## Importante
A fase visual/demonstrativa e os testes locais não equivalem a integração validada. A consulta persistente pelo QR, Storage de fotos, autenticação, RLS, movimentações transacionais e Realtime só serão considerados prontos após conexão e testes no novo Supabase V2.
