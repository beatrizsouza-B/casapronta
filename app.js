const projects = window.CASAPRONTa_PROJECTS || [];
const grid = document.getElementById("projectGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const bedroomFilter = document.getElementById("bedroomFilter");
const sortFilter = document.getElementById("sortFilter");
const resultCount = document.getElementById("resultCount");
const filterSummary = document.getElementById("filterSummary");
const emptyState = document.getElementById("emptyState");
const loadMoreButton = document.getElementById("loadMore");
const dialog = document.getElementById("projectDialog");
const dialogContent = document.getElementById("dialogContent");
const toast = document.getElementById("toast");
const quoteProject = document.getElementById("quoteProject");

let visibleCount = 9;
const favorites = new Set(JSON.parse(localStorage.getItem("casapronta-favorites") || "[]"));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function getFilteredProjects() {
  const term = searchInput.value.trim().toLocaleLowerCase("pt-BR");
  const category = categoryFilter.value;
  const bedrooms = bedroomFilter.value;

  let result = projects.filter(project => {
    const text = `${project.title} ${project.category} ${project.style} ${project.description}`.toLocaleLowerCase("pt-BR");
    const matchesSearch = !term || text.includes(term);
    const matchesCategory = !category || project.category === category;
    const matchesBedrooms = !bedrooms ||
      (bedrooms === "4" ? project.bedrooms >= 4 : project.bedrooms === Number(bedrooms));
    return matchesSearch && matchesCategory && matchesBedrooms;
  });

  if (sortFilter.value === "area-asc") result.sort((a,b) => a.area - b.area);
  if (sortFilter.value === "area-desc") result.sort((a,b) => b.area - a.area);
  return result;
}

function cardTemplate(project) {
  const favorite = favorites.has(project.id);
  return `
    <article class="project-card">
      <div class="card-image">
        <img src="${project.image}" alt="Imagem ilustrativa de ${project.title}" loading="lazy">
        <span class="card-category">${project.category}</span>
        <button class="favorite-btn ${favorite ? "is-favorite" : ""}" data-favorite="${project.id}" aria-label="${favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}">${favorite ? "♥" : "♡"}</button>
      </div>
      <div class="card-body">
        <div class="card-title-row"><h3>${project.title}</h3><span class="card-code">CP-${String(project.id).padStart(3,"0")}</span></div>
        <p>${project.style} · ${project.lot} de referência</p>
        <div class="card-specs">
          <span>▱ ${project.bedrooms} quartos</span>
          <span>♧ ${project.bathrooms} banheiros</span>
          <span>▣ ${project.garage} vaga(s)</span>
        </div>
        <div class="card-bottom"><span class="area-label">ÁREA CONSTRUÍDA<strong>${project.area} m²</strong></span>
          <button class="details-btn" data-details="${project.id}">Ver projeto <span>→</span></button>
        </div>
      </div>
    </article>`;
}

function renderProjects() {
  const filtered = getFilteredProjects();
  const shown = filtered.slice(0, visibleCount);
  grid.innerHTML = shown.map(cardTemplate).join("");
  resultCount.textContent = filtered.length;
  filterSummary.textContent = filtered.length === projects.length
    ? "Exibindo todos os projetos"
    : `Encontramos ${filtered.length} projeto(s) com esses filtros`;
  emptyState.hidden = filtered.length !== 0;
  loadMoreButton.hidden = shown.length >= filtered.length;
}

function clearFilters() {
  searchInput.value = "";
  categoryFilter.value = "";
  bedroomFilter.value = "";
  sortFilter.value = "featured";
  visibleCount = 9;
  renderProjects();
}

function openProject(id) {
  window.location.href = `project.html?id=${encodeURIComponent(id)}`;
}

grid.addEventListener("click", event => {
  const favoriteButton = event.target.closest("[data-favorite]");
  const detailButton = event.target.closest("[data-details]");
  if (favoriteButton) {
    const id = Number(favoriteButton.dataset.favorite);
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    localStorage.setItem("casapronta-favorites", JSON.stringify([...favorites]));
    renderProjects();
    showToast(favorites.has(id) ? "Projeto salvo nos favoritos." : "Projeto removido dos favoritos.");
  }
  if (detailButton) openProject(detailButton.dataset.details);
});

[searchInput, categoryFilter, bedroomFilter, sortFilter].forEach(control => {
  control.addEventListener("input", () => { visibleCount = 9; renderProjects(); });
});
document.getElementById("clearFilters").addEventListener("click", clearFilters);
document.getElementById("emptyClear").addEventListener("click", clearFilters);
loadMoreButton.addEventListener("click", () => { visibleCount += 9; renderProjects(); });

document.getElementById("closeDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

projects.forEach(project => {
  const option = document.createElement("option");
  option.value = project.id;
  option.textContent = `${project.title} (${project.area} m²)`;
  quoteProject.appendChild(option);
});
const previouslySelectedProject = localStorage.getItem("casapronta-selected-project");
if (previouslySelectedProject && projects.some(project => String(project.id) === previouslySelectedProject)) {
  quoteProject.value = previouslySelectedProject;
  localStorage.removeItem("casapronta-selected-project");
}

document.getElementById("quoteForm").addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const name = String(formData.get("name")).trim();
  const phone = String(formData.get("phone")).trim();
  const projectId = String(formData.get("project"));
  const selected = projects.find(project => String(project.id) === projectId);
  const message = String(formData.get("message")).trim();

  // ATENÇÃO: substitua pelo número comercial da empresa, com código do país e DDD.
  const whatsappNumber = "5561995259019";
  const text = [
    "Olá! Gostaria de solicitar informações/orçamento pela CasaPronta.",
    `Nome: ${name}`,
    `Meu WhatsApp: ${phone}`,
    `Projeto de interesse: ${selected ? selected.title + " - " + selected.area + " m²" : "Ainda estou pesquisando"}`,
    `Detalhes: ${message || "Gostaria de conversar sobre as possibilidades."}`
  ].join("\n");

  if (whatsappNumber === "55619995259019") {
    showToast("Configure o número de WhatsApp no arquivo js/app.js antes de publicar.");
    return;
  }
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
});

const mobileMenu = document.getElementById("mobileMenu");
const mainNav = document.getElementById("mainNav");
mobileMenu.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  mobileMenu.setAttribute("aria-expanded", String(open));
  mobileMenu.textContent = open ? "×" : "☰";
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  mobileMenu.setAttribute("aria-expanded", "false");
  mobileMenu.textContent = "☰";
}));


// Navegação por âncoras: garante que os links internos levem à seção correta, inclusive com o cabeçalho fixo.
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;

    event.preventDefault();

    // Fecha o menu mobile antes de navegar.
    if (mainNav.classList.contains("open")) {
      mainNav.classList.remove("open");
      mobileMenu.setAttribute("aria-expanded", "false");
      mobileMenu.textContent = "☰";
    }

    history.pushState(null, "", hash);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
renderProjects();
