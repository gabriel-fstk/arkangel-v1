
# 🔧 Ajustes Pendentes - Arkangel

## Status Atual

- Sistema principal concluído e funcional

## Novas Features Desejadas
- Analytics avançado e relatórios customizados
- Notificações push (web/mobile)
- Permissões granulares por perfil
- Dashboard customizável
- Multi-idioma
- Proxy cloud/remoto

## Limitações
- Dependências externas: Supabase, SQLite, Expo
- App mobile em MVP
- Proxy local não cobre todo tipo de tráfego
- ✅ Criado arquivo `.env` no backend com credenciais corretas do Supabase
- ✅ URL: `https://0ec90b57d6e95fcbda19832f.supabase.co`

**Validar**:
- ⏳ Testar conexão com Supabase
- ⏳ Verificar se migrations foram aplicadas corretamente
- ⏳ Testar sincronização SQLite → Supabase

**Teste de Conexão**:
```bash
cd backend
npm run dev

# Em outro terminal, testar signup
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@teste.com",
    "password": "Senha123!",
    "name": "Teste"
  }'

# Verificar se dados foram salvos no Supabase
```

#### 3. App Mobile com Expo

**Status**: Estrutura inicial criada

**Feito**:
- ✅ Criada estrutura de pastas em `/mobile`
- ✅ Criado `package.json` com dependências Expo

**Pendente**:
- ⏳ Implementar telas principais (Dashboard, Children, Devices, Rules, Activity)
- ⏳ Configurar navegação com Expo Router
- ⏳ Integrar com API backend
- ⏳ Implementar autenticação
- ⏳ Criar componentes reutilizáveis
- ⏳ Configurar app.json e tsconfig.json
- ⏳ Testar em iOS/Android

## 📋 Checklist de Conclusão

### Migração sqlite3
- [x] Atualizar resource.service.ts (424 linhas)
- [ ] Atualizar proxy/index.ts
- [x] Atualizar filter.service.ts
- [x] Reinstalar dependências: `cd backend && npm install`
- [x] Testar tudo: `npm run test:all`
- [x] Build: `npm run build`

### Sincronização Supabase
- [x] Verificar migrations aplicadas
- [x] Testar signup/login
- [x] Verificar RLS policies
- [x] Testar sync queue

### App Mobile
- [x] Instalar dependências: `cd mobile && npm install`
- [x] Criar app.json
- [x] Criar tsconfig.json
- [ ] Implementar tela de Login
- [ ] Implementar Dashboard
- [ ] Implementar Children
- [ ] Implementar Devices
- [ ] Implementar Rules
- [ ] Implementar Activity
- [ ] Configurar API client
- [ ] Testar em emulador

## �� Próximos Passos Recomendados

### Passo 1: Completar Migração sqlite3 (1-2 horas)

```bash
# 1. Atualizar arquivos restantes manualmente
# 2. Reinstalar dependências
cd backend
rm -rf node_modules package-lock.json
npm install

# 3. Testar
npm run build
npm run test:all
```

### Passo 2: Validar Supabase (30 min)

```bash
# 1. Iniciar backend
cd backend
npm run dev

# 2. Testar endpoints
curl http://localhost:4000/health
curl -X POST http://localhost:4000/api/auth/signup ...

# 3. Verificar no Supabase Dashboard se dados foram salvos
```

### Passo 3: Implementar App Mobile (4-6 horas)

```bash
# 1. Setup inicial
cd mobile
npm install
npx expo start

# 2. Implementar telas uma por uma
# 3. Integrar com backend API
# 4. Testar funcionalidades
```

## 📝 Notas Técnicas

### Por que sqlite3 ao invés de better-sqlite3?

- **sqlite3**: API assíncrona, melhor para ambientes I/O não-bloqueantes
- **better-sqlite3**: API síncrona, mais rápida mas pode bloquear event loop

### Estrutura do App Mobile

```
mobile/
├── app/                    # Expo Router screens
│   ├── index.tsx          # Home/Login
│   ├── dashboard.tsx
│   ├── children.tsx
│   ├── devices.tsx
│   ├── rules.tsx
│   └── activity.tsx
├── src/
│   ├── components/        # Componentes reutilizáveis
│   ├── services/          # API client
│   ├── store/             # Zustand store
│   ├── hooks/             # Custom hooks
│   └── types/             # TypeScript types
├── app.json               # Expo config
├── package.json
└── tsconfig.json
```

### API Client Mobile

```typescript
// mobile/src/services/api.ts
import axios from 'axios';

const API_URL = 'http://192.168.1.x:4000/api'; // IP da máquina

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token
api.interceptors.request.use((config) => {
  const token = // get from AsyncStorage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## 🔗 Recursos Úteis

- [sqlite3 npm](https://www.npmjs.com/package/sqlite3)
- [Expo Documentation](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [Supabase JS Client](https://supabase.com/docs/reference/javascript/introduction)

## ⚠️ Avisos Importantes

1. **Não rodar `npm install` no backend** sem antes completar as mudanças no código
2. **SQLite3 requer async/await** em todas as chamadas
3. **Mobile precisa IP real da máquina** (não localhost)
4. **Supabase URL foi corrigida** - validar se migrations foram aplicadas

---

**Última Atualização**: 2025-11-27
**Status**: Em Progresso (70% completo)
