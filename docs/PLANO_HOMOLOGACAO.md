# Plano de homologação — Estoque TI V2

## Regras do ambiente
1. Usar somente cadastros, nomes, quantidades e movimentações fictícias.
2. Não importar planilhas reais nem usuários reais.
3. Não configurar variáveis do Supabase de produção.
4. Não promover a V2 para produção durante esta etapa.
5. Registrar resultado, evidência, responsável e data para cada cenário.

## Massa fictícia inicial
| Código | Equipamento | Planta fictícia | Saldo inicial | Mínimo |
|---|---|---|---:|---:|
| TI-001 | Notebook Dell Latitude 5440 | Matriz | 18 | 5 |
| TI-002 | Monitor Dell 24 P2422H | Matriz | 26 | 8 |
| TI-003 | Teclado USB ABNT2 | Serra Azul | 4 | 10 |
| TI-004 | Mouse óptico USB | Piso Forte | 32 | 10 |
| TI-005 | Headset USB | Matriz | 0 | 4 |
| TI-006 | Impressora térmica Zebra | SC2 | 3 | 2 |

Todos os IDs QR desta fase são UUIDs fixos de demonstração. No backend, cada registro deverá receber seu próprio UUID persistente.

## Casos de teste

| ID | Cenário | Resultado esperado |
|---|---|---|
| UI-01 | Abrir dashboard em desktop | Layout preservado, sem quebra |
| UI-02 | Abrir menu em celular | Menu responsivo e navegável |
| EQ-01 | Pesquisar por código/nome | Somente itens correspondentes |
| EQ-02 | Filtrar por planta | Lista respeita a planta |
| EQ-03 | Cadastrar item fictício | Novo item aparece na lista e recebe UUID único |
| QR-01 | Gerar QR de dois cadastros | Conteúdos diferentes, cada um ligado ao UUID próprio |
| QR-02 | Ler QR de um cadastro | Abre o item correspondente |
| QR-03 | Ler QR desconhecido | Informa que não existe cadastro correspondente |
| QR-04 | Ler etiqueta após alterar saldo no banco | Na futura integração, exibe saldo atual consultado, não saldo impresso |
| CAM-01 | Autorizar câmera em HTTPS | Vídeo inicia e leitor permanece ativo |
| CAM-02 | Negar permissão | Mensagem clara e instrução para autorizar |
| CAM-03 | Dispositivo sem câmera | Mensagem de indisponibilidade |
| CAM-04 | Selecionar câmera traseira/frontal | Leitor reinicia usando a câmera selecionada |
| EST-01 | Entrada de quantidade positiva | Saldo aumenta pelo valor da entrada |
| EST-02 | Saída dentro do saldo | Saldo diminui corretamente |
| EST-03 | Saída maior que saldo | Operação bloqueada; saldo não fica negativo |
| EST-04 | Quantidade zero/negativa | Operação rejeitada |
| EST-05 | Atualização concorrente | Sem perda de saldo; atualização transacional no backend |
| RT-01 | Atualizar saldo com ficha aberta | Na integração, Realtime atualiza a ficha |
| SEC-01 | Usuário sem permissão tenta consultar planta | Acesso negado pelo RLS |
| SEC-02 | Usuário tenta movimentar outra planta | Operação bloqueada no backend |
| REL-01 | Conferir histórico | Tipo, quantidade, usuário, data e observação coerentes |

## Critérios de aceite antes de produção
- Todos os testes críticos QR, câmera, saldo e segurança aprovados.
- Build de produção sem erros.
- RLS testado com contas fictícias de perfis diferentes.
- Movimentação transacional validada no Supabase de laboratório.
- QR aponta para URL estável e busca o registro pelo UUID no banco.
- Atualização Realtime validada em dois dispositivos.
- Backup e plano de reversão documentados.
- Aprovação do responsável pelo sistema.

## Registro de execução
Preencher em cada rodada:
- Data/hora:
- Versão/commit:
- Navegador e dispositivo:
- Caso:
- Resultado: aprovado / reprovado / bloqueado:
- Evidência:
- Observação/correção:
