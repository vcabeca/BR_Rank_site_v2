// --- HELPERS ---
function showAlert(msg) {
  const el = document.getElementById('alert');
  el.textContent = msg;
  el.style.display = 'block';
}

function getSpecialIndex(nome) {
  const specials = [
    'outras estações',
    'sem identificação de estação',
    'total rádio'
  ];
  nome = (nome || '').trim().toLowerCase();
  const idx = specials.indexOf(nome);
  return idx >= 0 ? idx : -1;
}

function reindexPositions(tableId) {
  const tb = document.querySelector('#' + tableId + ' tbody');
  const rows = Array.from(tb.rows);

  rows.forEach((tr, i) => {
    if (tableId === 'rankingTable') {
      const emissora = tr.cells[1] ? tr.cells[1].textContent : '';
      const specialIndex = getSpecialIndex(emissora);
      tr.cells[0].textContent = specialIndex !== -1 ? '-' : (i + 1);
    } else {
      tr.cells[0].textContent = i + 1;
    }
  });
}

function attachSorting(tableId) {
  const table = document.getElementById(tableId);
  const tb = table.tBodies[0];
  const headers = table.tHead.querySelectorAll('th');
  
  headers.forEach((th, vi) => {
    if (vi === 0) return;
    
    th.addEventListener('click', () => {
      headers.forEach(h => {
        h.classList.remove('active', 'desc');
        const a = h.querySelector('.arrow');
        if (a) a.style.color = '';
      });
      
      th.classList.add('active', 'desc');
      const arrow = th.querySelector('.arrow');
      if (arrow) arrow.style.color = 'red';
      
      const dataCol = parseInt(th.dataset.index, 10);
      const type = th.dataset.type;
      const rows = Array.from(tb.rows);

      rows.sort((a, b) => {
        // emissora está sempre na coluna 2 (índice 1 em cells)
        const nomeA = a.cells[1] ? a.cells[1].textContent : '';
        const nomeB = b.cells[1] ? b.cells[1].textContent : '';

        const aSpecialIndex = getSpecialIndex(nomeA);
        const bSpecialIndex = getSpecialIndex(nomeB);

        if (aSpecialIndex !== bSpecialIndex) {
          // itens não especiais (index -1) ficam antes, e especiais seguem pela ordem definida
          if (aSpecialIndex === -1) return -1;
          if (bSpecialIndex === -1) return 1;
          return aSpecialIndex - bSpecialIndex;
        }

        let A = a.cells[dataCol + 1] ? a.cells[dataCol + 1].textContent.trim() : '';
        let B = b.cells[dataCol + 1] ? b.cells[dataCol + 1].textContent.trim() : '';

        if (type === 'number') {
          const toNum = s => {
            s = s.replace(/%/g, '').trim();
            return (s === '-' || s === '') ? 0 : parseFloat(s.replace(/\s/g, '').replace(',', '.'));
          };
          return toNum(B) - toNum(A);
        } else {
          return B.localeCompare(A, 'pt', { numeric: true, sensitivity: 'base' });
        }
      });

      rows.forEach(r => tb.appendChild(r));
      reindexPositions(tableId);
    });
  });
}

function buildHeader(cols, tableId) {
  const tr = document.querySelector('#' + tableId + ' thead tr');
  tr.innerHTML = '';
  
  const thPos = document.createElement('th');
  tr.appendChild(thPos);
  
  cols.forEach((name, idx) => {
    const th = document.createElement('th');
    th.dataset.index = idx;
    th.dataset.type = idx === 0 ? 'text' : 'number';
    th.textContent = name;
    
    const arrow = document.createElement('span');
    arrow.className = 'arrow';
    arrow.textContent = '▼';
    th.appendChild(arrow);
    tr.appendChild(th);
  });
}

function fillBody(linhas, tableId) {
  const tb = document.querySelector('#' + tableId + ' tbody');
  tb.innerHTML = '';

  linhas.forEach((linha, idx) => {
    const tr = document.createElement('tr');

    const tdPos = document.createElement('td');
    const emissoraLower = (linha.emissora || '').trim().toLowerCase();
    const specialIndex = getSpecialIndex(emissoraLower);
    tdPos.textContent = specialIndex !== -1 ? '-' : (idx + 1);
    tr.appendChild(tdPos);

    if (emissoraLower === 'total rádio') {
      tr.classList.add('row-total-radio');
    }

    const tdEm = document.createElement('td');
    let emissoraNome = linha.emissora;
    if (emissoraNome === 'Não sabe estação/posto') {
      emissoraNome = 'Sem identificação de Estação';
    }
    tdEm.textContent = emissoraNome;
    tdEm.className = 'col-emissora';
    tr.appendChild(tdEm);

    const tdR = document.createElement('td');
    tdR.textContent = linha.reach;
    tr.appendChild(tdR);

    const tdA = document.createElement('td');
    tdA.textContent = linha.aud;
    tr.appendChild(tdA);

    const tdS = document.createElement('td');
    tdS.textContent = linha.share;
    tr.appendChild(tdS);

    tb.appendChild(tr);
  });
}

function destacarColuna(tableId, colIdx) {
  const headers = document.querySelectorAll('#' + tableId + ' th');
  headers.forEach(h => {
    h.classList.remove('active', 'desc');
    const a = h.querySelector('.arrow');
    if (a) a.style.color = '';
  });
  
  if (headers[colIdx]) {
    headers[colIdx].classList.add('active', 'desc');
    const a = headers[colIdx].querySelector('.arrow');
    if (a) a.style.color = 'red';
  }
}

function carregarVaga(vaga, dados) {
  const d = dados[vaga];
  if (!d) return;
  
  document.getElementById('meta').textContent = d.descricao || '';
  buildHeader(['Estação', 'Reach Semanal', 'Aud Acumulada Véspera', 'Share Aud'], 'rankingTable');
  buildHeader(['Grupo', 'Reach Semanal', 'Aud Acumulada Véspera', 'Share Aud'], 'rankingTable2');
  fillBody(d.radios || [], 'rankingTable');
  fillBody(d.redes || [], 'rankingTable2');
  attachSorting('rankingTable');
  attachSorting('rankingTable2');

  // 1) destacar visualmente Reach
  setTimeout(() => destacarColuna('rankingTable', 2), 0);
  setTimeout(() => destacarColuna('rankingTable2', 2), 0);

  // 2) ordenar efectivamente por Reach Semanal (simular clique no cabeçalho 2)
  setTimeout(() => {
    const thReach1 = document.querySelector('#rankingTable thead th:nth-child(3)');
    const thReach2 = document.querySelector('#rankingTable2 thead th:nth-child(3)');
    if (thReach1) thReach1.click();
    if (thReach2) thReach2.click();
  }, 0);
}

function setupSelect(vagas, dados) {
  const sel = document.getElementById('datasetSelect');
  sel.innerHTML = '';
  
  vagas.forEach((v, i) => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = v;
    if (i === 0) opt.selected = true;
    sel.appendChild(opt);
  });
  
  sel.addEventListener('change', e => carregarVaga(e.target.value, dados));
}

// --- EXPORT ---
document.getElementById('export-button').addEventListener('click', () => {
  const vaga = document.getElementById('datasetSelect').value;
  const rows = document.querySelectorAll('#rankingTable tbody tr');
  let csv = 'Vaga;' + vaga + '\n';
  csv += 'Pos;Emissora;Reach Semanal;Aud Acumulada Véspera;Share Aud\n';
  
  rows.forEach(tr => {
    csv += Array.from(tr.cells).map(td => td.textContent.trim()).join(';') + '\n';
  });
  
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ranking_' + vaga.replace(/\s/g, '_') + '.csv';
  a.click();
  URL.revokeObjectURL(url);
});

// --- DOWNLOAD PDF ---
document.getElementById('info-button').addEventListener('click', () => {
  window.open('./files/BaremeRadio-Sintese%20Metodologica_2026.pdf', '_blank');
});

// --- INIT ---
(async function init() {
  try {
    const res = await fetch('dados_radios-2.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('Erro HTTP ' + res.status + ' ao carregar dados_radios-2.json');
    
    const dados = await res.json();
    const vagas = Object.keys(dados);
    
    if (!vagas.length) throw new Error('dados_radios-2.json está vazio');
    
    setupSelect(vagas, dados);
    carregarVaga(vagas[0], dados);
  } catch (err) {
    console.error(err);
    showAlert('⚠️ ' + err.message);
  }
})();

// Collapsible note functionality
document.addEventListener('DOMContentLoaded', function() {
  const headers = document.querySelectorAll('.collapsible-header');
  headers.forEach(header => {
    header.addEventListener('click', function() {
      const content = this.nextElementSibling;
      content.classList.toggle('show');
      const icon = this.querySelector('.toggle-icon');
      icon.src = content.classList.contains('show') ? './files/minus-colapse.png' : './files/Plus-colapse.png';
    });
  });
});
