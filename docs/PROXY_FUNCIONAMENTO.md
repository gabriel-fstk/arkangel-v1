# Documentação do Funcionamento Atual do Proxy

## Visão Geral
O proxy implementado neste projeto atua como um servidor HTTP/HTTPS intermediário, responsável por:
- Interceptar requisições de clientes.
- Verificar regras de filtragem e restrições por criança (childId).
- Registrar atividades e decisões (permitido, bloqueado, alerta) no banco SQLite.
- Encaminhar ou bloquear o tráfego conforme as regras e categorias.

## Fluxo de Funcionamento
1. **Inicialização**
   - O proxy é iniciado automaticamente ao rodar o backend (`src/proxy/index.ts`).
   - Utiliza as configurações de porta e certificados (se HTTPS).
   - Inicializa serviços de logging e banco de dados.

2. **Interceptação de Requisições**
   - Ao receber uma requisição, extrai o domínio e o `childId` (identificador da criança).
   - Chama o serviço de filtro (`filterService.checkDomain`) para avaliar a requisição.

3. **Verificação de Regras**
   - O filtro verifica:
     - Lista negra e lista branca globais.
     - Regras personalizadas cadastradas para o `childId` (ex: bloqueio de domínios específicos).
     - Categoria do domínio (adulto, jogos, etc).
   - A decisão pode ser: `BLOCK`, `WARN`, ou `ALLOW`.

4. **Ação Tomada**
   - Se `BLOCK`: a requisição é negada e registrada como bloqueada.
   - Se `WARN`: pode ser permitida, mas registrada como alerta.
   - Se `ALLOW`: a requisição é encaminhada ao destino.

5. **Registro de Atividades**
   - Todas as decisões são registradas no banco SQLite, incluindo domínio, ação, categoria, motivo e `childId`.
   - Logs detalhados são gravados em arquivos (`logs/`).

6. **Simulação via API**
   - Endpoint `/api/proxy/simulate-proxy` permite simular o comportamento do proxy para um domínio e `childId` via REST, útil para testes e validação de regras.


## Pontos de Atenção
- O proxy depende do correto cadastro das regras no banco para funcionar conforme esperado.
- O SQLite pode apresentar erros de concorrência sob alta carga; foi adicionado `PRAGMA busy_timeout = 5000` para mitigar.
- O fluxo pode ser ajustado para incluir fila de gravação de logs se necessário.

## Problemas e Limitações Atuais (02/12/2025)

- **Regras não aplicadas corretamente:** Algumas regras cadastradas não estão sendo reconhecidas ou aplicadas pelo proxy, mesmo com o registro de atividades funcionando.
- **Proxy não funcional em produção:** O proxy não está operando de forma estável ou confiável, apresentando falhas ao bloquear ou permitir domínios conforme esperado.
- **Erros de concorrência no SQLite:** Sob múltiplos acessos simultâneos, ocorrem erros `SQLITE_BUSY: database is locked`, mesmo após configuração de `busy_timeout`.
- **Dependência de cadastro manual:** O funcionamento correto depende do cadastro manual e preciso das regras no banco, o que pode gerar inconsistências.
- **Necessidade de fila para logs:** Em cenários de alta concorrência, pode ser necessário implementar uma fila para gravação de logs e evitar bloqueios no banco.
- **Falta de testes automatizados para regras:** Não há cobertura automatizada suficiente para garantir que todas as regras cadastradas estão sendo aplicadas corretamente.

Esses pontos devem ser analisados e priorizados para ajustes futuros, visando garantir o funcionamento confiável do proxy.

## Arquivos Relacionados
- `src/proxy/index.ts`: implementação principal do proxy.
- `src/services/filter.service.ts`: lógica de filtragem e verificação de regras.
- `src/services/sqlite.service.ts`: acesso ao banco e registro de atividades.
- `src/controllers/proxy.controller.ts`: endpoint de simulação.

---

*Esta documentação reflete o funcionamento em 02/12/2025. Recomenda-se revisá-la após ajustes futuros.*
