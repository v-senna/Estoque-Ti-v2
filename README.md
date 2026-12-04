# Estoque TI V2 — Homologação

Ambiente independente para validar a próxima versão do sistema de gestão de equipamentos de TI.

## Isolamento
- Somente dados fictícios.
- Sem conexão com Supabase nesta fase.
- Sem autenticação real.
- Não usar credenciais, dados ou banco da V1.
- A publicação de homologação não é produção.

## Funcionalidades demonstrativas
- Dashboard, equipamentos, movimentações e relatórios.
- QR Code único por cadastro, baseado em um UUID estável.
- Leitor QR usando câmera do dispositivo.
- Consulta local do item pelo UUID lido.
- Interface responsiva preservando o layout visual da primeira entrega.

## Executar
```bash
npm install
npm run dev
npm test
npm run build
```

## Netlify
- Branch de homologação: `test/v2-homologacao-dados-ficticios`
- Build command: `npm run build`
- Publish directory: `dist`

## Limites desta fase
A câmera lê QR Codes reais, mas os dados consultados ainda são fictícios e ficam no frontend. Não há consulta dinâmica ao Supabase, sincronização entre dispositivos, Realtime, persistência ou autenticação. A integração com o banco de laboratório será uma etapa posterior.

## Plano de homologação
Consulte `docs/PLANO_HOMOLOGACAO.md`.
