# Estoque TI V2 — Homologação visual e funcional

A V2 reutiliza o frontend real da V1 para manter a experiência já conhecida pela equipe. O escopo desta entrega é acrescentar foto única por cadastro, QR Code permanente baseado no ID primário do equipamento e leitura pela câmera.

## Interface preservada
- Cabeçalho e seletor de planta.
- Cards e listagem de equipamentos.
- Cadastro e edição.
- Navegação inferior original.
- Movimentações e relatórios da V1.

O leitor é acessado pelo botão **Ler QR Code** na tela Equipamentos; a navegação principal não foi reorganizada.

## Recursos adicionados
- Uma foto opcional por cadastro, com compressão no navegador e prévia no cadastro/lista/ficha.
- QR Code que contém a URL `/equipamento/{id}`, em que `id` é o UUID primário daquele cadastro.
- QR Code não contém quantidade e não muda com entradas ou saídas.
- Etiqueta imprimível.
- Leitor por câmera com preferência pela câmera traseira.
- Ficha de consulta que procura o registro pelo ID e mostra a quantidade atual armazenada no ambiente de teste.

## Modo de homologação atual
Sem variáveis de ambiente do Supabase, o app usa somente dados fictícios:
- Seis cadastros de demonstração por planta.
- Dados e movimentações salvos no `localStorage` do navegador.
- Foto comprimida salva como dado local no navegador.
- Novos cadastros recebem UUID estável por registro e QR Code baseado no mesmo UUID.

**Limitação desta fase:** registros criados pelo usuário são locais ao navegador/dispositivo em que foram cadastrados. Para compartilhar novos registros, fotos e quantidades entre celulares/computadores, precisamos conectar o novo Supabase V2 e testar Storage, RLS, operações de estoque e Realtime.

## Isolamento obrigatório
- Não configurar credenciais do Supabase de produção.
- Não importar planilhas reais nem usuários reais.
- Manter o site Netlify separado da V1.
- Não promover esta branch à produção.

## Netlify — ambiente de homologação
- Branch: `feat/v2-mesmo-layout-v1-foto-qr`
- Build: `npm run build`
- Publish directory: `dist`
- Nesta fase, manter variáveis Supabase não configuradas para permanecer no modo de dados fictícios.

## Qualidade
```bash
npm install
npm test
npm run build
```

Ver `docs/PLANO_HOMOLOGACAO.md` para cenários e critérios de aceite.

## Próxima fase
Conectar exclusivamente o projeto Supabase V2, ajustar a camada de dados ao esquema UUID/planta atual, armazenar fotos no bucket privado, validar políticas RLS, registrar movimentações transacionais e atualizar a ficha por Realtime. Só então considerar testes compartilhados entre dispositivos e possível promoção.
