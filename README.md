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
- QR Codes demonstrativos escaneáveis por equipamento.\n- Módulo Leitor QR com acesso à câmera e seleção de câmeras disponíveis.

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
Esta versão utiliza dados fictícios em memória. Não há conexão com Supabase, não autentica usuários e não grava estoque real. O leitor acessa a câmera real após autorização do usuário. Os QR Codes demonstrativos identificam itens fictícios pelo código interno; ainda não são URLs persistentes nem consultam o banco.

A integração será feita posteriormente com o projeto Supabase exclusivo da V2. **Nunca configurar este projeto com credenciais do Supabase de produção.**
