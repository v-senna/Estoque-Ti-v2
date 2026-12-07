# Plano de homologação — Estoque TI V2

## Escopo desta rodada
Validar o frontend com o layout da V1, fotografia única por cadastro, QR Code vinculado ao ID primário, impressão da etiqueta, leitura pela câmera e consulta da ficha com massa fictícia local.

## Regras
1. Usar somente cadastros, nomes, quantidades, fotos e movimentações fictícias.
2. Não importar planilhas ou usuários reais.
3. Não configurar variáveis do Supabase de produção.
4. Manter a V2 em um site Netlify separado da V1.
5. Não publicar em produção antes de aprovar todas as fases.
6. Registrar navegador, dispositivo, caso, resultado e evidência.

## Massa fictícia atual
O navegador cria seis equipamentos de demonstração por planta (Matriz, Serra Azul, Piso Forte, Cecafi RN e SC2). Os UUIDs iniciais são determinísticos entre dispositivos para facilitar a leitura de etiquetas de teste. Cadastros criados durante o teste recebem UUIDs aleatórios e ficam salvos no navegador que os criou.

| Código | Equipamento | Saldo de demonstração | Mínimo |
|---|---|---:|---:|
| NB-001 | Notebook Dell Latitude 5420 | 2 | 3 |
| MN-025 | Monitor LG 27 Full HD | 5 | 5 |
| TC-110 | Teclado USB Logitech K120 | 50 | 10 |
| NBK-012 | Nobreak SMS 1200VA | 8 | 8 |
| SW-005 | Switch TP-Link 24 portas | 0 | 2 |
| PR-033 | Impressora HP LaserJet | 3 | 1 |
| PC-017 | Desktop Lenovo ThinkCentre | 1 | 2 |
| MS-008 | Mouse sem fio Logitech M370 | 22 | 10 |

Todos os dados acima são fictícios. O estado do modo local é armazenado em `localStorage`.

## Testes automatizados
| ID | Cenário | Critério |
|---|---|---|
| CI-01 | `npm test` | Testes de QR/UUID e regras básicas de entrada/saída aprovados |
| CI-02 | `npm run build` | Build Vite/PWA finaliza sem erro |
| QR-01 | Gerar etiquetas de dois registros | URLs diferentes com o ID primário de cada registro |
| QR-02 | Alterar estoque por entrada/saída | O conteúdo do QR permanece idêntico |
| QR-03 | URL/QR inválido | O leitor rejeita conteúdo sem rota/UUID válido |
| EST-01 | Entrada válida | Quantidade soma |
| EST-02 | Saída válida | Quantidade diminui |
| EST-03 | Saída maior que saldo | Bloqueada, sem saldo negativo |
| EST-04 | Quantidade zero, negativa ou fracionária | Rejeitada |

## Testes manuais nesta rodada
| ID | Cenário | Resultado esperado |
|---|---|---|
| UI-01 | Abrir em desktop | Aparência/navegação equivalente à V1 |
| UI-02 | Abrir em celular | Layout responsivo preservado |
| EQ-01 | Cadastrar equipamento | Registro aparece na lista com ID UUID |
| IMG-01 | Selecionar uma foto | Prévia aparece e fica vinculada ao único cadastro |
| IMG-02 | Substituir/remover foto | Apenas a foto daquele cadastro muda |
| QR-04 | Abrir QR da ficha | Código é escaneável e usa o ID do registro |
| QR-05 | Imprimir etiqueta | Etiqueta mostra QR, referência, nome e ID |
| CAM-01 | Permitir câmera em HTTPS | Vídeo inicia |
| CAM-02 | Negar permissão | Orientação de autorização aparece |
| CAM-03 | Dispositivo sem câmera | Mensagem de indisponibilidade aparece |
| CAM-04 | Selecionar câmera alternativa | Scanner reinicia usando a câmera escolhida |
| SCAN-01 | Ler QR de item de demonstração | Ficha correta abre |
| SCAN-02 | Alterar saldo e reabrir ficha no mesmo navegador | Ficha mostra o saldo salvo atual |
| SCAN-03 | Ler QR de item criado em outro navegador/dispositivo | **Bloqueado nesta fase local**; só será validado após conectar Supabase V2 |

## Próxima fase — Supabase V2
Ainda pendente:
- Conectar ao Supabase V2 (e somente ao projeto de laboratório).
- Alinhar os campos do frontend com as tabelas UUID e `planta_id` UUID já criadas.
- Garantir que o QR use o ID primário persistente.
- Upload e leitura de foto no bucket privado do Storage.
- RLS validado para perfis e plantas fictícias.
- Movimentação transacional atualizando saldo + histórico.
- Realtime atualizando a ficha aberta quando outra sessão movimentar o equipamento.
- Testar leitura do mesmo QR em dois dispositivos independentes.

## Critérios antes de produção
- Testes automatizados e build aprovados.
- Leitura real da câmera validada em Android e iOS.
- Consulta de QR no backend e atualização de estoque entre dois dispositivos.
- Foto privada acessível somente conforme política de autorização definida.
- RLS e movimentações negativas/concorrentes testadas.
- Backup, plano de reversão e aprovação formal.
- V1 e seu Supabase permanecem preservados durante todo o processo.

## Registro por cenário
- Data/hora:
- Commit/versão:
- Caso:
- Dispositivo/navegador:
- Resultado: aprovado / reprovado / bloqueado:
- Evidência:
- Observação/correção:
