# Estoque TI V2 — Laboratório

Aplicação de demonstração da próxima versão do sistema de gestão de equipamentos de TI da Cerâmica Carmelo Fior.

## Primeira entrega: interface demonstrativa

- Dashboard com indicadores fictícios.
- Navegação responsiva para desktop e celular.
- Listagem e busca de equipamentos.
- Filtro por planta.
- Cadastro demonstrativo em memória.
- Histórico de movimentações com observações.
- Telas iniciais de relatórios, usuários e configurações.
- Prévia visual de identificação QR Code.

## Tecnologias
- React 18 + Vite
- Lucide React
- CSS responsivo

## Executar localmente
```bash
npm install
npm run dev
```

## Publicação Netlify
- Build command: `npm run build`
- Publish directory: `dist`

## Aviso importante
Esta versão utiliza dados fictícios em memória. Não há conexão com Supabase, não autentica usuários e não grava estoque real. O QR Code exibido é apenas uma representação visual, não é ainda um código escaneável persistente.

A integração será feita posteriormente com o projeto Supabase exclusivo da V2. **Nunca configurar este projeto com credenciais do Supabase de produção.**
