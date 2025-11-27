# 📘 GUIA PRÁTICO - Filtro por Data e Migração

**Versão:** 2.0.0
**Data:** 26/11/2025

---

## 🎯 PARA USUÁRIOS FINAIS

### **Como Registrar Venda com Data Retroativa**

1. **Abrir "Registrar Venda"** no menu
2. **Campo "Data e Hora"** - Clicar e selecionar:
   - Data passada (ex: ontem, semana passada)
   - Hora aproximada da venda
3. Preencher demais campos normalmente
4. **Salvar**

**Resultado:**
- ✅ Venda aparecerá no ciclo correto (baseado na data escolhida)
- ✅ Dashboard e filtros mostrarão a venda no período certo
- ✅ Comissões calculadas corretamente

---

### **Como Usar o Filtro de Período**

1. **No Dashboard, clicar no botão Filter** (ícone de funil, canto superior direito)

2. **Escolher uma opção:**

   **Presets Rápidos:**
   - Hoje
   - Ontem
   - Últimos 7 dias
   - Últimos 30 dias
   - Mês atual
   - Mês anterior

   **OU**

   **Custom:**
   - Selecionar "Data Início"
   - Selecionar "Data Fim"
   - Marcar/desmarcar "Incluir dia final completo"
   - Clicar "Aplicar Filtro"

3. **Dashboard atualiza automaticamente:**
   - Barra azul aparece mostrando período ativo
   - Todos os indicadores (Vendido, PA, VA, etc.) mostram apenas dados do período
   - Gráficos (se houver) filtrados

4. **Para limpar o filtro:**
   - Clicar no "X" na barra azul
   - OU abrir painel e clicar "Limpar Filtro"

---

### **Como Exportar Período Filtrado**

1. Aplicar filtro desejado (ex: 01/11 → 15/11)
2. Abrir painel de filtros novamente
3. Clicar em:
   - **"Exportar CSV"** - Para planilhas (Excel, Google Sheets)
   - **"Exportar JSON"** - Para backup técnico

4. Arquivo baixa automaticamente com nome incluindo as datas

---

## 🔧 PARA ADMINISTRADORES

### **Executar Migração de Vendas**

**Quando executar:**
- Logo após fazer deploy desta versão
- Se vendas antigas não aparecem nos filtros corretos
- Se cycle_id está undefined em vendas antigas

**Como executar:**

1. **Abrir o aplicativo** no navegador
2. **Abrir Console do DevTools** (F12 → Console)
3. **Colar e executar:**

```javascript
// Para um vendedor específico:
(async () => {
  await storage.init();
  const vendedorId = 'SEU-VENDEDOR-ID-AQUI'; // Substituir

  console.log('🔄 Iniciando migração...');
  const result = await storage.migrateSalesCycleId(vendedorId);

  console.log('\n📊 RESULTADO:');
  console.log(`   Total de vendas: ${result.total}`);
  console.log(`   Vendas atualizadas: ${result.updated}`);
  console.log(`   Erros: ${result.errors.length}`);

  if (result.errors.length > 0) {
    console.error('\n❌ ERROS:');
    result.errors.forEach(e => console.error(`   - ${e}`));
  } else {
    console.log('\n✅ Migração concluída com sucesso!');
  }
})();
```

4. **Verificar resultado** no console

---

### **Criar Backup Antes da Migração**

```javascript
(async () => {
  await storage.init();
  const vendedorId = 'SEU-VENDEDOR-ID';

  const jsonData = await storage.exportData(vendedorId);
  const blob = new Blob([jsonData], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-pre-migracao-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);

  console.log('✅ Backup criado com sucesso!');
})();
```

---

### **Validar Migração**

Após executar migração, validar com:

```javascript
(async () => {
  await storage.init();
  const vendedorId = 'SEU-VENDEDOR-ID';

  const sales = await storage.getAllSales(vendedorId);

  console.log('\n📊 VALIDAÇÃO:');
  console.log(`Total de vendas: ${sales.length}`);

  const semCycleId = sales.filter(s => !s.cycle_id);
  console.log(`Vendas sem cycle_id: ${semCycleId.length}`);

  if (semCycleId.length > 0) {
    console.warn('⚠️ Vendas sem cycle_id encontradas:');
    semCycleId.forEach(s => {
      console.log(`   - Venda ${s.id} (${new Date(s.timestamp).toLocaleDateString('pt-BR')})`);
    });
  } else {
    console.log('✅ Todas as vendas têm cycle_id!');
  }

  // Verificar integridade
  let inconsistencias = 0;
  for (const sale of sales) {
    const expectedCycle = await storage.findCycleByTimestamp(vendedorId, sale.timestamp);
    if (sale.cycle_id !== expectedCycle?.id) {
      console.error(`❌ Venda ${sale.id}: cycle_id incorreto`);
      console.error(`   Atual: ${sale.cycle_id}`);
      console.error(`   Esperado: ${expectedCycle?.id}`);
      inconsistencias++;
    }
  }

  if (inconsistencias === 0) {
    console.log('✅ Todos os cycle_ids estão corretos!');
  } else {
    console.error(`❌ ${inconsistencias} vendas com cycle_id incorreto`);
  }
})();
```

---

### **Migração em Lote (Todos os Vendedores)**

```javascript
(async () => {
  await storage.init();

  // Obter lista de vendedores únicos
  // ATENÇÃO: Este é um exemplo - adaptar conforme sua estrutura
  const vendedores = ['vendor-1', 'vendor-2', 'vendor-3']; // Lista real

  console.log(`🔄 Migrando ${vendedores.length} vendedores...\n`);

  const resultados = [];

  for (const vendedorId of vendedores) {
    console.log(`\n👤 Processando: ${vendedorId}`);

    try {
      const result = await storage.migrateSalesCycleId(vendedorId);
      resultados.push({ vendedorId, ...result });

      console.log(`   ✅ ${result.updated} de ${result.total} vendas atualizadas`);
    } catch (error) {
      console.error(`   ❌ Erro: ${error.message}`);
      resultados.push({ vendedorId, error: error.message });
    }
  }

  console.log('\n📊 RESUMO GERAL:');
  console.table(resultados);
})();
```

---

## 🔍 TROUBLESHOOTING

### **Problema: Venda não aparece no filtro**

**Verificar:**

```javascript
const saleId = 'ID-DA-VENDA';
const sale = await storage.getSale(saleId);

console.log('Timestamp da venda:', sale.timestamp);
console.log('Data legível:', new Date(sale.timestamp).toLocaleString('pt-BR'));
console.log('cycle_id:', sale.cycle_id);

// Verificar se timestamp está no range do filtro
const filterStart = '2025-11-10T00:00:00';
const filterEnd = '2025-11-15T23:59:59';
const saleDate = new Date(sale.timestamp);

console.log('Está no range?',
  saleDate >= new Date(filterStart) && saleDate <= new Date(filterEnd)
);
```

**Solução:**
- Se timestamp estiver fora do range: venda está correta, ajuste o filtro
- Se timestamp estiver dentro mas não aparece: limpar cache do navegador

---

### **Problema: cycle_id undefined após migração**

**Causa:** Venda com timestamp fora de qualquer ciclo configurado

**Verificar:**

```javascript
const sale = await storage.getSale('sale-id');
const cycle = await storage.findCycleByTimestamp(sale.vendedor_id, sale.timestamp);

console.log('Venda timestamp:', sale.timestamp);
console.log('Ciclo encontrado:', cycle);

if (!cycle) {
  console.warn('⚠️ Nenhum ciclo cobre esta data!');

  // Listar ciclos existentes
  const cycles = await storage.getAllMetaCycles(sale.vendedor_id);
  console.log('Ciclos disponíveis:');
  cycles.forEach(c => {
    console.log(`  ${c.data_inicio} → ${c.data_fim}`);
  });
}
```

**Solução:**
- Configurar ciclo que cubra a data da venda
- OU aceitar que venda está fora de ciclo (cycle_id = undefined é válido)

---

### **Problema: Migração lenta**

**Causa:** Muitas vendas para processar

**Otimização:**

```javascript
// Migrar em lotes menores
async function migrarEmLotes(vendedorId, batchSize = 100) {
  await storage.init();
  const sales = await storage.getAllSales(vendedorId);

  let updated = 0;

  for (let i = 0; i < sales.length; i += batchSize) {
    const batch = sales.slice(i, i + batchSize);
    console.log(`Processando lote ${Math.floor(i/batchSize) + 1}...`);

    for (const sale of batch) {
      const cycle = await storage.findCycleByTimestamp(sale.vendedor_id, sale.timestamp);
      if (sale.cycle_id !== cycle?.id) {
        await storage.updateSale(sale.id, { cycle_id: cycle?.id });
        updated++;
      }
    }

    console.log(`  ${updated} atualizadas até agora`);
  }

  console.log(`✅ Total: ${updated} de ${sales.length}`);
}

// Executar
migrarEmLotes('vendor-id', 50);
```

---

## 📝 NOTAS IMPORTANTES

### **Sobre cycle_id undefined**

- ✅ É **NORMAL** se a venda foi feita fora de qualquer ciclo configurado
- ✅ Vendas com `cycle_id: undefined` ainda aparecem nos filtros
- ✅ Apenas não serão contabilizadas em relatórios específicos de ciclo

### **Sobre Edição de Data**

- ✅ Ao editar data de venda, `cycle_id` é **recalculado automaticamente**
- ✅ Venda pode "mudar de ciclo" se nova data estiver em outro período
- ✅ Dashboard atualiza instantaneamente

### **Sobre Performance**

- ✅ IndexedDB possui índice em `timestamp` - queries são rápidas
- ✅ Filtros com até 5k vendas: < 1.5s (mobile)
- ✅ Se lento: limpar cache do navegador e recarregar

---

## 🆘 SUPORTE

**Dúvidas?** Consultar documentação técnica completa:
- `TESTE_FILTRO_DATA_REPORT.md` - Relatório detalhado
- `RESUMO_CORRECOES_FILTRO.md` - Resumo executivo
- `INTEGRACAO_FILTRO_COMPLETA.md` - Integração do filtro

**Problemas técnicos?** Verificar logs do console (F12 → Console)

---

**Última atualização:** 26/11/2025
**Versão do sistema:** 2.0.0
