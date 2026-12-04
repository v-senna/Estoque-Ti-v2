# Estoque TI — Versão 2.0 (Laboratório)

Projeto experimental independente do sistema de Gestão de Equipamentos de T.I. utilizado em produção.

## Objetivo

Validar melhorias antes de qualquer decisão de incorporá-las à versão de produção, começando por:

- Uma fotografia opcional por cadastro de equipamento.
- Um QR Code único por cadastro (não por unidade física).
- Consulta mobile da ficha do equipamento ao escanear o QR Code.
- Exibição da fotografia, código, planta, situação e quantidade atual.
- Testes de movimentação e atualização da quantidade em tempo real/ao recarregar a ficha.

## Isolamento obrigatório

Esta versão deve utilizar:

- Repositório GitHub próprio: `v-senna/Estoque-Ti-v2`.
- Projeto Supabase exclusivo para testes.
- Bucket de Storage exclusivo para fotografias de teste.
- Site/ambiente Netlify separado, somente quando necessário.

**Nunca configurar esta versão com as credenciais do Supabase ou Netlify de produção.**
Não copiar arquivos `.env`, chaves, tokens, dados pessoais ou dados reais de usuários.

## Estratégia técnica inicial

Manter React + Vite + Supabase + PostgreSQL, aproveitando a experiência da versão 1.0, mas revisar a implementação antes de reutilizar componentes.

### Modelo de dados proposto (a validar)

- `equipamentos`: manter os dados operacionais e acrescentar `foto_path` (caminho do arquivo no Storage) e `qr_token` (identificador aleatório e único).
- O QR Code deve conter somente uma URL pública de consulta com identificador opaco; nunca incluir quantidade, nome de usuário, credenciais ou dados sensíveis.
- A página de consulta deve buscar a quantidade atual no banco. Assim, mudanças no estoque não exigem reimprimir a etiqueta.
- A fotografia será armazenada no Supabase Storage; no banco fica apenas o caminho do arquivo.
- Definir acesso de leitura da ficha pública com cuidado, sem expor dados internos ou permitir movimentações sem autenticação.

## Etapas

1. Preparar a base do frontend a partir da V1.0, sem credenciais nem dados de produção.
2. Criar e configurar um novo projeto Supabase de laboratório.
3. Criar migrações próprias para foto e QR Code.
4. Implementar upload/visualização de foto.
5. Implementar geração, impressão e leitura do QR Code.
6. Criar uma página de consulta segura e responsiva.
7. Testar com registros fictícios e validar permissões.
8. Documentar resultados antes de qualquer migração para produção.

## Status

- [x] Repositório de laboratório criado.
- [x] Regras de isolamento documentadas.
- [ ] Base React/Vite preparada.
- [ ] Projeto Supabase de laboratório criado.
- [ ] Foto por equipamento.
- [ ] QR Code único por cadastro.
- [ ] Página mobile de consulta.
- [ ] Testes funcionais e de segurança.

## Desenvolvimento

As alterações devem ser feitas primeiro em branches de trabalho e integradas à `main` após revisão e testes. A publicação em hospedagem é manual e separada da produção.
