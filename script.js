const charts = {};
const money = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const integer = new Intl.NumberFormat('pt-BR');
const decimal = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
const el = id => document.getElementById(id);
const setText = (id,value) => { if(el(id)) el(id).textContent = value; };

function normalized(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,'-')}
function toNumber(value){
  if(typeof value==='number') return Number.isFinite(value)?value:0;
  if(value===null||value===undefined||value==='') return 0;
  let s=String(value).trim().replace(/R\$/gi,'').replace(/%/g,'').replace(/\s/g,'');
  if(s.includes(',')&&s.includes('.')) s=s.replace(/\./g,'').replace(',','.');
  else if(s.includes(',')) s=s.replace(',','.');
  else if((s.match(/\./g)||[]).length>1) s=s.replace(/\./g,'');
  else if(/^-?\d{1,3}\.\d{3}$/.test(s)) s=s.replace('.','');
  const n=Number(s);return Number.isFinite(n)?n:0;
}
function pct(v){if(v==null||v==='')return'—';const n=toNumber(v),value=Math.abs(n)<=1?n*100:n;return`${value.toFixed(1).replace('.',',')}%`}
function percentValue(v){const n=toNumber(v);return Math.abs(n)<=1?n*100:n}
function driveImage(url){const s=String(url||'').trim();const m=s.match(/\/d\/([\w-]+)/)||s.match(/[?&]id=([\w-]+)/);return m?`https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600`:s}
function latest(rows,field){for(let i=(rows||[]).length-1;i>=0;i--){const raw=rows[i][field];if(raw!==''&&raw!=null)return toNumber(raw)}return null}
function badge(value){const text=value||'—';return `<span class="status ${normalized(text)}">${text}</span>`}
function escapeHtml(value){return String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function table(id,rows,cols){const target=el(id);if(!target)return;target.innerHTML=rows?.length?`<table class="data-table"><thead><tr>${cols.map(c=>`<th>${c.label}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${cols.map(c=>`<td>${c.status?badge(r[c.key]):c.format?c.format(r[c.key]):escapeHtml(r[c.key]??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="muted empty">Sem dados preenchidos.</p>'}
function chart(id,type,labels,datasets,extra={}){if(!el(id))return;if(charts[id])charts[id].destroy();charts[id]=new Chart(el(id),{type,data:{labels,datasets},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},animation:{duration:650},plugins:{legend:{position:'bottom',labels:{color:'#d9dde5',usePointStyle:true,boxWidth:7,font:{size:10}}}},scales:{x:{grid:{display:false},ticks:{color:'#aeb5c1',font:{size:10}}},y:{beginAtZero:true,grid:{color:'rgba(255,255,255,.10)'},ticks:{color:'#aeb5c1',font:{size:10}}}},...extra}})}
function configMap(rows){return Object.fromEntries((rows||[]).map(r=>[r.Campo,r.Valor]))}
function excelDate(value){const n=Number(value);if(Number.isFinite(n)&&n>30000){const d=new Date(Date.UTC(1899,11,30)+n*86400000);return new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(d)}if(!value)return'—';const d=new Date(value);return Number.isNaN(d.getTime())?String(value):new Intl.DateTimeFormat('pt-BR').format(d)}

function render(data,mode='online',failures=[]){
  const cfg=configMap(data.config);
  const project=cfg.Projeto||'Avenida 105';
  const responsible=cfg.Responsavel||'Responsável não informado';
  const date=excelDate(cfg.DataAtualizacao);
  setText('project-name',project);setText('responsavel',responsible);setText('update-date',date);setText('cover-date',date);setText('cover-responsible',responsible);document.title=`${project} | Dashboard`;
  if(cfg.ImagemCapa){const heroImg=el('hero-image')?.querySelector('img');if(heroImg)heroImg.src=driveImage(cfg.ImagemCapa)}
  const previsto=latest(data.avancoSemanal,'Previsto'),realizado=latest(data.avancoSemanal,'Realizado');
  setText('kpi-previsto',previsto==null?'—':pct(previsto));setText('kpi-realizado',realizado==null?'—':pct(realizado));const desvio=previsto!=null&&realizado!=null?realizado-previsto:null;setText('kpi-desvio',desvio==null?'Aguardando preenchimento':`${desvio>=0?'+':''}${pct(desvio)} frente ao previsto`);setText('kpi-financeiro',money.format((data.fluxoSemanal||[]).reduce((s,r)=>s+toNumber(r.Aprovado),0)));setText('kpi-equipe',integer.format((data.funcionarios||[]).reduce((s,r)=>s+toNumber(r.Numero),0)));setText('kpi-criticos',integer.format((data.pontos||[]).filter(r=>normalized(r.Status)==='critico').length));const closed=(data.contratacoes||[]).reduce((s,r)=>s+['Obra','Suprimentos','Gerenciadora'].filter(k=>normalized(r[k])==='fechado').length,0);setText('kpi-contratos',integer.format(closed));
  chart('chart-weekly','bar',(data.avancoSemanal||[]).map(r=>r.Semana),[{label:'Previsto',data:(data.avancoSemanal||[]).map(r=>percentValue(r.Previsto)),backgroundColor:'rgba(237,28,36,.25)',borderColor:'#ed1c24',borderWidth:1,borderRadius:7},{label:'Realizado',data:(data.avancoSemanal||[]).map(r=>percentValue(r.Realizado)),backgroundColor:'#f5f5f5',borderRadius:7}],{scales:{y:{beginAtZero:true,ticks:{callback:v=>v+'%'}}}});
  chart('chart-cumulative','line',(data.avancoAcumulado||[]).map(r=>r.Mes),[{label:'Previsto',data:(data.avancoAcumulado||[]).map(r=>percentValue(r.Previsto)),borderColor:'#ed1c24',backgroundColor:'rgba(237,28,36,.08)',fill:true,tension:.35,spanGaps:true},{label:'Realizado',data:(data.avancoAcumulado||[]).map(r=>percentValue(r.Realizado)),borderColor:'#f5f5f5',backgroundColor:'rgba(23,32,51,.05)',fill:true,tension:.35,spanGaps:true}],{scales:{y:{beginAtZero:true,ticks:{callback:v=>v+'%'}}}});
  // Curva S: as quatro séries são exibidas em valores monetários (R$), exatamente como informadas na planilha.
  // Células vazias permanecem como null para que cada linha de realizado termine no último mês efetivamente preenchido.
  const curvaSRows=data.curvaS||[];
  const curvaSValue=(v,formatter)=>v===null||v===undefined||String(v).trim()===''?null:formatter(v);
  const curvaField=(r,...keys)=>{for(const k of keys){if(r&&r[k]!==undefined&&r[k]!==null&&String(r[k]).trim()!=='')return r[k]}return null};
  chart('chart-scurve','line',curvaSRows.map(r=>r.Mes),[
    {label:'Físico previsto',data:curvaSRows.map(r=>curvaSValue(curvaField(r,'FísicoPrevisto','FisicoPrevisto','FisicaPrevisto','Físico Previsto','Fisico Previsto','Física Previsto','Física Prevista'),toNumber)),borderColor:'#ed1c24',backgroundColor:'rgba(237,28,36,.04)',pointRadius:3,pointHoverRadius:5,borderWidth:2,tension:.35,spanGaps:false},
    {label:'Físico realizado',data:curvaSRows.map(r=>curvaSValue(curvaField(r,'FísicoRealizado','FisicoRealizado','FisicaRealizado','Físico Realizado','Fisico Realizado','Física Realizado','Física Realizada'),toNumber)),borderColor:'#f5f5f5',backgroundColor:'rgba(245,245,245,.04)',pointRadius:3,pointHoverRadius:5,borderWidth:2,tension:.35,spanGaps:false},
    {label:'Financeiro previsto',data:curvaSRows.map(r=>curvaSValue(r.FinanceiroPrevisto,toNumber)),borderColor:'#7c3aed',borderDash:[6,5],pointRadius:3,pointHoverRadius:5,borderWidth:2,tension:.35,spanGaps:false},
    {label:'Financeiro realizado',data:curvaSRows.map(r=>curvaSValue(r.FinanceiroRealizado,toNumber)),borderColor:'#d97706',borderDash:[6,5],pointRadius:3,pointHoverRadius:5,borderWidth:2,tension:.35,spanGaps:false}
  ],{
    plugins:{
      legend:{position:'bottom',labels:{color:'#d9dde5',usePointStyle:true,boxWidth:7,font:{size:10}}},
      tooltip:{callbacks:{label:ctx=>`${ctx.dataset.label}: ${money.format(ctx.parsed.y)}`}}
    },
    scales:{
      x:{grid:{display:false},ticks:{color:'#aeb5c1',font:{size:10}}},
      y:{type:'linear',position:'left',beginAtZero:true,grid:{color:'rgba(255,255,255,.10)'},ticks:{color:'#aeb5c1',font:{size:10},callback:v=>money.format(v)}}
    }
  });
  chart('chart-fin-weekly','bar',(data.fluxoSemanal||[]).map(r=>r.Semana),[{label:'Pedido',data:(data.fluxoSemanal||[]).map(r=>toNumber(r.Pedido)),backgroundColor:'rgba(237,28,36,.25)',borderColor:'#ed1c24',borderWidth:1,borderRadius:7},{label:'Aprovado',data:(data.fluxoSemanal||[]).map(r=>toNumber(r.Aprovado)),backgroundColor:'#f5f5f5',borderRadius:7}],{scales:{y:{beginAtZero:true,ticks:{callback:v=>money.format(v)}}}});
  chart('chart-workers','bar',(data.funcionarios||[]).map(r=>r.Empresa),[{label:'Funcionários',data:(data.funcionarios||[]).map(r=>toNumber(r.Numero)),backgroundColor:'#ed1c24',borderRadius:7}],{indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,grid:{color:'rgba(255,255,255,.10)'},ticks:{precision:0}},y:{grid:{display:false}}}});
  table('quarterly-table',data.fluxoTrimestral,[{key:'Mes',label:'Mês'},{key:'Previsto',label:'Previsto',format:v=>money.format(toNumber(v))},{key:'Realizado',label:'Situação',status:true}]);table('points-table',data.pontos,[{key:'Item',label:'Item'},{key:'Descricao',label:'Descrição'},{key:'Responsavel',label:'Responsável'},{key:'Status',label:'Status',status:true}]);table('contracts-table',data.contratacoes,[{key:'Atividade',label:'Atividade'},{key:'Obra',label:'Obra',status:true},{key:'Suprimentos',label:'Suprimentos',status:true},{key:'Gerenciadora',label:'Gerenciadora',status:true}]);table('utilities-table',data.concessionarias,[{key:'N',label:'#'},{key:'Etapa',label:'Etapa'},{key:'Status',label:'Status',status:true}]);table('rocontec-table',data.rocontec,[{key:'Mes',label:'Mês',format:excelDate},{key:'TaxaAdm',label:'Taxa administrativa',status:true},{key:'Folha',label:'Folha',status:true}]);
  const gallery=el('gallery');gallery.innerHTML=data.fotos?.length?data.fotos.map((r,i)=>`<button class="photo" type="button" data-photo="${i}"><img loading="lazy" src="${driveImage(r.URL)}" alt="${escapeHtml(r.Titulo||'Foto da obra')}"><span>${escapeHtml(r.Titulo||'Foto da obra')}</span></button>`).join(''):'<p class="muted empty">Nenhuma foto cadastrada.</p>';gallery.querySelectorAll('[data-photo]').forEach(btn=>btn.addEventListener('click',()=>openLightbox(data.fotos[Number(btn.dataset.photo)])));
  const layout=data.layout?.[0];if(layout?.URL){el('layout-card').style.backgroundImage=`url("${driveImage(layout.URL)}")`;el('layout-card').innerHTML=`<a href="${layout.URL}" target="_blank" rel="noopener">Abrir ${escapeHtml(layout.Titulo||'layout')}</a>`}
  const modeBox=el('data-mode');if(mode==='backup'){modeBox.textContent='Visualização de segurança: o Google Sheets não respondeu.';modeBox.classList.remove('hidden')}else if(failures.length){modeBox.textContent=`Dados online carregados. Abas temporariamente indisponíveis: ${failures.join(', ')}.`;modeBox.classList.remove('hidden')}else modeBox.classList.add('hidden');
}

function openLightbox(photo){el('lightbox-image').src=driveImage(photo.URL);setText('lightbox-title',photo.Titulo||'Foto da obra');el('lightbox').classList.add('open');el('lightbox').setAttribute('aria-hidden','false')}
function closeLightbox(){el('lightbox').classList.remove('open');el('lightbox').setAttribute('aria-hidden','true')}
async function init(){el('alert').classList.add('hidden');el('loading').classList.remove('hidden');try{const result=await loadAllSheets();render(result.data,'online',result.failures)}catch(error){console.warn(error);render(SAMPLE_DATA,'backup');el('alert').innerHTML='<strong>O dashboard abriu com uma cópia de segurança.</strong> Confirme se a planilha continua publicada na Web.';el('alert').classList.remove('hidden')}finally{el('loading').classList.add('hidden')}}

el('refresh-btn').addEventListener('click',init);el('lightbox-close').addEventListener('click',closeLightbox);el('lightbox').addEventListener('click',event=>{if(event.target===el('lightbox'))closeLightbox()});document.addEventListener('keydown',event=>{if(event.key==='Escape')closeLightbox()});document.querySelectorAll('[data-scroll]').forEach(btn=>btn.addEventListener('click',()=>document.querySelector(btn.dataset.scroll)?.scrollIntoView({behavior:'smooth'})));
const navLinks=[...document.querySelectorAll('.top-nav a[href^="#"]')];const sections=navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);const observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(!visible)return;navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${visible.target.id}`))},{rootMargin:'-25% 0px -65%',threshold:[0,.25,.6]});sections.forEach(s=>observer.observe(s));
init();

// Carrossel automático da capa: troca a cada 4 segundos com transição suave.
(function initHeroCarousel(){
  const slides = Array.from(document.querySelectorAll('#hero-image .hero-slide'));
  if (slides.length < 2) return;
  let current = 0;
  window.setInterval(() => {
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
  }, 4000);
})();

// Geração do PDF do dashboard do dia via impressão do navegador.
// O navegador preserva canvases (gráficos) e permite escolher "Salvar como PDF".
(function initPdfExport(){
  const button = document.getElementById('pdf-export-btn');
  if(!button) return;

  const originalTitle = document.title;

  function fileDate(){
    const now = new Date();
    const dd = String(now.getDate()).padStart(2,'0');
    const mm = String(now.getMonth()+1).padStart(2,'0');
    const yyyy = now.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
  }

  window.addEventListener('beforeprint',()=>{
    document.title = `AV105_Dashboard_${fileDate()}`;
    // Mantém uma única imagem de capa visível no PDF.
    const slides = Array.from(document.querySelectorAll('#hero-image .hero-slide'));
    if(slides.length){
      slides.forEach((slide,i)=>slide.classList.toggle('print-active',i===0));
    }
    Object.values(charts).forEach(chartInstance=>{
      try{ chartInstance.resize(); }catch(_e){}
    });
  });

  window.addEventListener('afterprint',()=>{
    document.title = originalTitle;
    document.querySelectorAll('#hero-image .hero-slide').forEach(slide=>slide.classList.remove('print-active'));
    Object.values(charts).forEach(chartInstance=>{
      try{ chartInstance.resize(); }catch(_e){}
    });
  });

  button.addEventListener('click',async()=>{
    const previous = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '↻ Atualizando dados…';
    try{
      // Atualiza a planilha antes de preparar o relatório do dia.
      await init();
      button.innerHTML = '▣ Preparando PDF…';
      await new Promise(resolve=>setTimeout(resolve,700));
      window.print();
    }catch(error){
      console.warn('Não foi possível atualizar antes do PDF:',error);
      window.print();
    }finally{
      setTimeout(()=>{
        button.disabled = false;
        button.innerHTML = previous;
      },500);
    }
  });
})();



// Visualização dos documentos em PDF no mesmo padrão do Projeto Perfis Revisado.
(function initProjectPdfViewer(){
  const modal=document.getElementById('project-pdf-modal');
  const frame=document.getElementById('project-pdf-frame');
  const close=document.getElementById('project-pdf-close');
  const title=document.getElementById('project-pdf-title');
  const label=document.getElementById('project-pdf-label');
  const newTab=document.getElementById('project-pdf-new-tab');
  if(!modal||!frame||!close) return;

  const previews=[document.getElementById('project-pdf-preview'), ...document.querySelectorAll('.pdf-document-preview')].filter(Boolean);
  function openPdf(preview){
    const pdfUrl=preview.dataset.pdfUrl||'./assets/projeto.PDF';
    const pdfTitle=preview.dataset.pdfTitle||'Projeto Perfis Revisado';
    const pdfLabel=preview.dataset.pdfLabel||'PROJETO';
    if(title) title.textContent=pdfTitle;
    if(label) label.textContent=pdfLabel;
    if(newTab) newTab.href=pdfUrl;
    frame.title=pdfTitle;
    frame.src=pdfUrl+'#view=FitH';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
  }
  function closePdf(){
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    frame.src='';
    document.body.style.overflow='';
  }
  previews.forEach(preview=>preview.addEventListener('click',()=>openPdf(preview)));
  close.addEventListener('click',closePdf);
  modal.querySelectorAll('[data-pdf-close]').forEach(node=>node.addEventListener('click',closePdf));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&modal.classList.contains('open'))closePdf()});
})();

// Popup discreto de Controle administrativo (taxa administrativa e folha) — a tabela
// já é preenchida normalmente pela função render() em #rocontec-table, agora dentro do modal.
(function initAdminModal(){
  const trigger=document.getElementById('admin-trigger-btn');
  const modal=document.getElementById('admin-modal');
  const close=document.getElementById('admin-modal-close');
  if(!trigger||!modal||!close) return;

  function openAdmin(){
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow='hidden';
  }
  function closeAdmin(){
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow='';
  }
  trigger.addEventListener('click',openAdmin);
  close.addEventListener('click',closeAdmin);
  modal.querySelectorAll('[data-admin-close]').forEach(node=>node.addEventListener('click',closeAdmin));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&modal.classList.contains('open'))closeAdmin()});
})();
