const allProjects = window.CASAPRONTa_PROJECTS || [];
const page = document.getElementById('projectPage');
const params = new URLSearchParams(window.location.search);
const project = allProjects.find(item => item.id === Number(params.get('id')));
document.getElementById('year').textContent = new Date().getFullYear();

if (!project) {
  page.innerHTML = '<div class="loading-message"><h2>Projeto não encontrado</h2><p>Volte ao catálogo e escolha um dos 50 modelos.</p><a class="button button-primary" href="index.html#catalogo">Ver catálogo</a></div>';
} else {
  document.title = `${project.title} | CasaPronta`;
  const extraImages = allProjects.filter(item => item.id !== project.id).slice((project.id * 2) % 35, (project.id * 2) % 35 + 2).map(item => item.image);
  const rooms = [
    '<div class="room living">SALA DE ESTAR</div>',
    '<div class="room kitchen">COZINHA / JANTAR</div>',
    ...Array.from({length: Math.max(1, project.bedrooms)}, (_,i) => `<div class="room bed">QUARTO ${i+1}</div>`),
    '<div class="room bath">BANHEIRO</div>',
    ...(project.suites ? ['<div class="room bath">BANHO SUÍTE</div>'] : []),
    '<div class="room">CIRCULAÇÃO</div>'
  ].join('');
  page.innerHTML = `
    <div class="project-breadcrumb"><a href="index.html">Início</a> / <a href="index.html#catalogo">Catálogo</a> / ${project.title}</div>
    <div class="project-detail-head"><div><span class="eyebrow">${project.category.toUpperCase()} · ${project.style.toUpperCase()}</span><h1>${project.title}</h1><p>${project.description}</p></div><span class="project-code">CP-${String(project.id).padStart(3,'0')}</span></div>
    <div class="project-gallery"><div class="project-gallery-main"><img src="${project.image}" alt="Imagem ilustrativa da fachada de ${project.title}"></div><div class="project-gallery-side"><img src="${extraImages[0] || project.image}" alt="Referência visual complementar"><img src="${extraImages[1] || project.image}" alt="Outra referência visual complementar"></div></div>
    <div class="detail-layout"><section class="detail-section"><h2>Sobre este projeto</h2><p>${project.description} O modelo apresenta uma referência inicial para ajudar você a visualizar a distribuição dos espaços e conversar sobre as possibilidades para seu terreno.</p>
      <div class="detail-specs"><div class="detail-spec"><strong>${project.area} m²</strong><span>Área construída de referência</span></div><div class="detail-spec"><strong>${project.bedrooms}</strong><span>Quartos</span></div><div class="detail-spec"><strong>${project.bathrooms}</strong><span>Banheiros</span></div><div class="detail-spec"><strong>${project.suites}</strong><span>Suítes</span></div><div class="detail-spec"><strong>${project.garage}</strong><span>Vagas de garagem</span></div><div class="detail-spec"><strong>${project.lot}</strong><span>Terreno de referência</span></div></div>
      <div class="floorplan-card"><div class="floorplan-title"><h2>Planta baixa ilustrativa</h2><small>Estudo conceitual</small></div><div class="floorplan">${rooms}</div><p class="floorplan-legend">Esquema visual simplificado, sem escala e sem medidas técnicas.</p></div>
      <div class="technical-warning"><strong>Importante:</strong> as imagens e o esquema de planta desta página são ilustrativos, não representam uma planta arquitetônica executiva. Medidas, paredes, portas, janelas, estrutura e instalações devem ser definidos por arquiteto ou engenheiro habilitado, conforme o terreno e a legislação local.</div>
    </section><aside class="detail-aside"><h3>Gostou deste modelo?</h3><p>Solicite informações para adaptar a ideia ao seu terreno, às necessidades da sua família e ao seu orçamento.</p><p><strong>Referência:</strong> CP-${String(project.id).padStart(3,'0')}<br><strong>Área:</strong> ${project.area} m²<br><strong>Investimento:</strong> Sob consulta</p><a class="button button-primary" href="index.html#orcamento" id="quoteLink">Solicitar orçamento ↗</a><a class="button button-outline" href="index.html#catalogo">Ver outros projetos</a></aside></div>`;
  document.getElementById('quoteLink').addEventListener('click', () => {
    try { localStorage.setItem('casapronta-selected-project', String(project.id)); } catch(e) {}
  });
}
