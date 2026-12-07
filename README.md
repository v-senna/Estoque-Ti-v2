# Estoque TI V2 — Laboratório

A V2 preserva a interface e a navegação da primeira versão do sistema Gestão de Equipamentos T.I. da Cerâmica Carmelo Fior. O desenvolvimento adiciona fotografia individual e QR Code permanente por cadastro.

## Objetivo funcional
- Manter o cabeçalho, seletor de planta, cartões, navegação inferior, telas de cadastro, movimentação e relatórios da V1.
- Uma foto opcional por cadastro de equipamento.
- Um QR Code único por registro de equipamento (não por unidade física).
- Leitura pela câmera e abertura da ficha correspondente.
- Consulta da quantidade atual no banco; o QR Code não armazena quantidade.
- Ambiente de homologação isolado, com dados e fotos fictícios.

## Isolamento
- Supabase novo e exclusivo para homologação.
- Netlify separado da produção.
- Nunca utilizar as credenciais ou dados reais da V1 durante testes.
- Não publicar esta branch como produção.

## Configuração local/Netlify
- Build: `npm run build`
- Publish directory: `dist`
- Variáveis somente do Supabase V2: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

## Etapas
1. Preservar o frontend visual V1.
2. Implementar foto única, UUID permanente e geração/ impressão do QR.
3. Implementar scanner e ficha do equipamento.
4. Conectar ao Supabase V2 e validar consulta dinâmica, Storage, movimentação, RLS e Realtime.
5. Homologar com massa fictícia antes de qualquer decisão de produção.
