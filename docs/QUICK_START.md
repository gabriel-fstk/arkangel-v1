
# 🚀 Arkangel - Guia de Início Rápido

## ⚡ Inicie em 5 Minutos

### 1. Instale as dependências
```bash
npm install
cd backend && npm install
```

### 2. Configure o backend
O arquivo `.env` já está pronto (backend/.env). Edite se necessário.

### 3. Inicie os serviços
```bash
# Terminal 1 - Backend API
cd backend && npm run dev
# Terminal 2 - Proxy
cd backend && npm run proxy
# Terminal 3 - Frontend
cd frontend && npm run dev
```

### 4. Teste a aplicação
1. Acesse http://localhost:8080
2. Faça login (mock ou real, conforme ambiente)
3. Explore o dashboard e cadastre crianças/dispositivos/regras

### 5. Testes de API
Use o arquivo `backend/api-tests.http` para testar todos os endpoints (copie tokens/IDs manualmente).

---
## 📋 Comandos Úteis

### Backend
```bash
cd backend
# Desenvolvimento
npm run dev              # API com hot reload
npm run proxy            # Proxy HTTP/HTTPS
# Build
npm run build            # Compilar TypeScript
```

### Frontend
```bash
npm run dev              # Iniciar dashboard
```

### Mobile
Veja `mobile/README.md` para rodar o app mobile (MVP).

---
## Limitações
- Variáveis em `.http` não são automáticas (copie manualmente)
- Login mock pode ser removido em produção
- Proxy local não cobre todo tipo de tráfego

## Futuro
- Scripts de setup automatizado
- Deploy cloud

---

## 🧪 Testar o Sistema Completo

### Teste 1: API Backend

```bash
# Health check
curl http://localhost:4000/health

# Criar conta
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@teste.com",
    "password": "Senha123!",
    "name": "Usuário Teste"
  }'

# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@teste.com",
    "password": "Senha123!"
  }'
```

### Teste 2: Proxy Service

```bash
# Configurar proxy no terminal
export http_proxy=http://localhost:8888
export https_proxy=http://localhost:8888

# Testar
curl http://google.com
curl http://porn.com  # Deve ser bloqueado!
```

### Teste 3: Frontend

1. Acesse http://localhost:5173
2. Faça login
3. Adicione uma criança em "Children"
4. Adicione um dispositivo em "Devices"
5. Crie uma regra em "Rules"
6. Veja atividades em "Activity"

---

## 📱 Configurar Dispositivo para usar Proxy

### Windows

1. Configurações → Rede e Internet → Proxy
2. Ativar "Usar servidor proxy"
3. Endereço: `localhost` ou `IP_DO_SERVIDOR`
4. Porta: `8888`

### macOS

1. Preferências do Sistema → Rede
2. Avançado → Proxies
3. Marcar "Proxy Web (HTTP)" e "Proxy Web Seguro (HTTPS)"
4. Servidor: `localhost:8888` ou `IP_DO_SERVIDOR:8888`

### iOS

1. Configurações → Wi-Fi
2. Toque na rede conectada (ⓘ)
3. Configurar Proxy → Manual
4. Servidor: `IP_DO_SERVIDOR`
5. Porta: `8888`

### Android

1. Configurações → Wi-Fi
2. Pressione e segure na rede
3. Modificar rede → Avançado
4. Proxy → Manual
5. Nome do host: `IP_DO_SERVIDOR`
6. Porta: `8888`

---

## 🎯 Fluxo Básico de Uso

### 1. Criar Conta (via API ou Frontend)

```bash
POST /api/auth/signup
{
  "email": "pai@exemplo.com",
  "password": "SenhaSegura123!",
  "name": "João Silva"
}
```

### 2. Adicionar Criança

No frontend: **Children → Add Child**
- Nome: "Maria"
- Data de nascimento: "2010-05-15"
- Iniciais: "MS"

### 3. Adicionar Dispositivo

No frontend: **Devices → Add Device**
- Nome: "iPhone da Maria"
- Tipo: "smartphone"
- Proprietário: "Maria"

### 4. Criar Regra

No frontend: **Rules → Add Rule**
- Nome: "Bloquear Redes Sociais"
- Categoria: "Content Filter"
- Padrão: `*.facebook.*,*.instagram.*,*.tiktok.*`
- Ação: "BLOCK"
- Aplicar a: "Maria"

### 5. Configurar Proxy

Configure o dispositivo para usar `localhost:8888`

### 6. Monitorar

Acesse **Activity** para ver todas as requisições em tempo real!

---

## 🐛 Problemas Comuns

### Backend não inicia

```bash
# Verificar porta
lsof -i :4000

# Matar processo
kill -9 PID

# Reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Proxy não funciona

```bash
# Verificar se está rodando
lsof -i :8888

# Testar manualmente
curl -x http://localhost:8888 http://example.com
```

### Frontend não conecta com API

Verifique o CORS em `backend/.env`:
```
CORS_ORIGIN=http://localhost:5173
```

### Supabase connection error

Verifique as credenciais em `backend/.env`:
```
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=ey...
```

---

## 📊 Verificar se Está Funcionando

### Backend API ✅

```bash
curl http://localhost:4000/health
# Deve retornar: {"success": true, "message": "..."}
```

### Proxy ✅

```bash
curl -x http://localhost:8888 http://google.com
# Deve retornar o HTML do Google
```

### Frontend ✅

```bash
# Deve abrir no navegador
open http://localhost:5173
```

### Database ✅

```bash
# Ver logs do backend
cd backend
npm run dev
# Deve ver: "🚀 Arkangel API Server running on port 4000"
```

---

## 📚 Documentação Completa

- **README Principal**: `PROJECT_README.md`
- **Backend**: `backend/README.md`
- **Frontend**: `FRONTEND_SCOPE.md`
- **Implementação**: `IMPLEMENTATION_SUMMARY.md`

---

## 🎓 Próximos Passos

1. ✅ Rodar todos os testes: `cd backend && npm run test:all`
2. ✅ Explorar a API: Ver `backend/README.md#api-endpoints`
3. ✅ Personalizar regras: Adicionar suas próprias categorias
4. ✅ Deploy: Seguir guias de deploy nos READMEs

---

## 💡 Dicas

- Use **Postman** ou **Insomnia** para testar a API
- Veja os logs em `backend/logs/` para debug
- O SQLite está em `backend/data/local.db`
- Frontend persiste dados no localStorage (sem backend)

---

## 🆘 Suporte

- Issues: Abra uma issue no repositório
- Docs: Leia os READMEs completos
- Logs: Verifique `backend/logs/combined.log`

---

**Pronto! 🎉 Seu sistema Arkangel está funcionando!**

**Status**: ✅ Production Ready
**Versão**: 1.0.0
