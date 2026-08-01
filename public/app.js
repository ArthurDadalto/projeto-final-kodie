document.addEventListener('DOMContentLoaded', () => {
  const refreshBtn = document.getElementById('refresh-btn');
  const tableBody = document.getElementById('table-body');
  const tableEl = document.getElementById('materials-table');
  const loadingEl = document.getElementById('loading-state');

  const statSolicitado = document.getElementById('stat-solicitado');
  const statEstoque = document.getElementById('stat-estoque');
  const statComprar = document.getElementById('stat-comprar');

  const formatNumber = (num) => new Intl.NumberFormat('pt-BR').format(num);

  const renderStatusBadge = (status) => {
    let className = '';
    switch(status) {
      case 'Disponível': className = 'status-disponivel'; break;
      case 'Faltante Parcial': className = 'status-parcial'; break;
      case 'Solicitar Compra': className = 'status-comprar'; break;
      default: className = '';
    }
    return `<span class="status-badge ${className}">${status}</span>`;
  };

  const loadData = async () => {
    tableEl.classList.add('hidden');
    loadingEl.classList.remove('hidden');
    
    try {
      const response = await fetch('/api/materiais');
      if (!response.ok) {
        throw new Error('Falha ao buscar dados');
      }
      const data = await response.json();
      
      let totalSolicitado = 0;
      let totalEstoque = 0;
      let totalComprar = 0;

      tableBody.innerHTML = '';

      data.forEach(item => {
        totalSolicitado += item.qtdSolicitada;
        totalEstoque += item.qtdEstoque;
        totalComprar += item.qtdComprar;

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${item.codigo}</strong></td>
          <td>${item.descricao}</td>
          <td class="number-col">${formatNumber(item.qtdSolicitada)}</td>
          <td class="number-col">${formatNumber(item.qtdEstoque)}</td>
          <td class="number-col" style="color: ${item.qtdComprar > 0 ? 'var(--status-red-text)' : 'inherit'}; font-weight: ${item.qtdComprar > 0 ? '600' : 'normal'}">
            ${formatNumber(item.qtdComprar)}
          </td>
          <td>${renderStatusBadge(item.status)}</td>
        `;
        tableBody.appendChild(tr);
      });

      statSolicitado.textContent = formatNumber(totalSolicitado);
      statEstoque.textContent = formatNumber(totalEstoque);
      statComprar.textContent = formatNumber(totalComprar);

      loadingEl.classList.add('hidden');
      tableEl.classList.remove('hidden');

    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      alert('Não foi possível conectar ao servidor. Verifique se o backend Node.js está rodando.');
      loadingEl.innerHTML = '<p style="color: var(--status-red-text)">Falha de conexão com a API.</p>';
    }
  };

  refreshBtn.addEventListener('click', loadData);

  // Initial load
  loadData();
});
