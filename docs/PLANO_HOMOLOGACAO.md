# Plano de homologação — Estoque TI V2

## Regras
1. Somente dados fictícios e fotos de teste.
2. Não importar planilhas reais nem usuários reais.
3. Não usar credenciais ou banco da V1.
4. Não promover a V2 para produção durante a homologação.
5. Registrar resultado, navegador, dispositivo e evidência.

## Massa de testes
| Código | Equipamento fictício | Planta | Quantidade | Mínimo |
|---|---|---|---:|---:|
| TI-001 | Notebook Dell Latitude 5440 | Matriz | 18 | 5 |
| TI-002 | Monitor Dell 24 P2422H | Matriz | 26 | 8 |
| TI-003 | Teclado USB ABNT2 | Serra Azul | 4 | 10 |
| TI-004 | Mouse óptico USB | Piso Forte | 32 | 10 |
| TI-005 | Headset USB | Matriz | 0 | 4 |
| TI-006 | Impressora térmica Zebra | SC2 | 3 | 2 |

## Casos
| ID | Cenário | Resultado esperado |
|---|---|---|
| UI-01 | Acessar em desktop | Layout consistente com V1 |
| UI-02 | Acessar em celular | Navegação adaptada sem perda de funções |
| EQ-01 | Pesquisar por código/nome | Itens corretos |
| EQ-02 | Filtrar planta/categoria/status | Lista filtrada corretamente |
| EQ-03 | Cadastrar equipamento | ID e QR exclusivos |
| IMG-01 | Anexar foto JPG/PNG | Uma foto por cadastro, prévia correta |
| IMG-02 | Substituir foto | Foto anterior substituída sem duplicação |
| QR-01 | Exibir etiqueta | QR individual e escaneável |
| QR-02 | Ler QR | Identifica o UUID correto |
| QR-03 | Ler QR inválido | Mensagem de não encontrado |
| QR-04 | Ler QR de outro dispositivo | Consulta o mesmo registro no backend |
| CAM-01 | Permitir câmera em HTTPS | Vídeo inicia |
| CAM-02 | Negar permissão | Orientação para autorizar |
| CAM-03 | Sem câmera | Erro claro |
| EST-01 | Entrada válida | Saldo cresce |
| EST-02 | Saída válida | Saldo diminui |
| EST-03 | Saída acima do saldo | Bloqueada; saldo não negativo |
| EST-04 | Quantidade zero/negativa | Rejeitada |
| DB-01 | Recarregar cadastro/QR | Dados persistem |
| DB-02 | Mudar saldo e escanear novamente | Quantidade atual do banco |
| RT-01 | Alterar saldo com ficha aberta | Atualização Realtime |
| SEC-01 | Usuário sem planta tenta consultar | RLS nega |
| SEC-02 | Tentativa de escrita não autorizada | RLS/RPC nega |
| REL-01 | Histórico | Dados, usuário, data e observação coerentes |

## Critérios de aprovação
- Testes de interface, QR, foto, estoque e câmera aprovados.
- Build e testes automatizados aprovados.
- Operações de estoque transacionais no backend.
- QR armazena identificador opaco permanente, nunca quantidade.
- Consulta de ficha lê banco, não dados embutidos no QR.
- RLS validado com perfis fictícios.
- Realtime validado em dois dispositivos.
- Backup e plano de reversão documentados.
- Aprovação formal antes da produção.

## Log de execução
- Data/hora:
- Commit:
- Caso:
- Dispositivo/navegador:
- Resultado (aprovado/reprovado/bloqueado):
- Evidência:
- Observação:
