const API_BASE = 'https://rickandmortyapi.com/api/character';
const cardsContainer = document.getElementById('cards');
const loading = document.getElementById('loading');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const searchInput = document.getElementById('searchInput');

let currentPage = 1;
let lastQuery = '';

function createCard(character){
  const card = document.createElement('article');
  card.className = 'card';

  const img = document.createElement('img');
  img.src = character.image;
  img.alt = character.name;

  const name = document.createElement('h3');
  name.innerText = character.name;

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.innerText = `${character.species} • ${character.gender}`;

  const status = document.createElement('div');
  status.className = 'status ' + (character.status ? character.status.toLowerCase() : 'unknown');
  status.innerText = character.status || 'Unknown';

  card.appendChild(img);
  card.appendChild(name);
  card.appendChild(meta);
  card.appendChild(status);

  return card;
}

async function fetchCharacters(page = 1, name = ''){
  try{
    loading.style.display = 'block';
    let url = `${API_BASE}?page=${page}`;
    if(name) url += `&name=${encodeURIComponent(name)}`;
    const res = await fetch(url);
    if(!res.ok) {
      if(res.status === 404){
        if(page === 1){
          cardsContainer.innerHTML = '<p style="color:#cfeffd">Nenhum personagem encontrado.</p>';
        }
        loadMoreBtn.style.display = 'none';
        loading.style.display = 'none';
        return;
      }
      throw new Error('Erro na requisição');
    }
    const data = await res.json();
    data.results.forEach(ch => {
      const card = createCard(ch);
      cardsContainer.appendChild(card);
    });
    if(data.info && data.info.next){
      loadMoreBtn.style.display = 'inline-block';
      currentPage = page;
    } else {
      loadMoreBtn.style.display = 'none';
    }
    loading.style.display = 'none';
  } catch (err){
    console.error(err);
    loading.style.display = 'none';
    if(page === 1){
      cardsContainer.innerHTML = '<p style="color:#cfeffd">Ocorreu um erro ao carregar os personagens.</p>';
    }
  }
}

loadMoreBtn.addEventListener('click', () => {
  const nextPage = currentPage + 1;
  fetchCharacters(nextPage, lastQuery);
});

searchInput.addEventListener('input', (e) => {
  const q = e.target.value.trim();
  lastQuery = q;
  cardsContainer.innerHTML = '';
  currentPage = 1;
  if(q === '') {
    fetchCharacters(1, '');
  } else {
    fetchCharacters(1, q);
  }
});

fetchCharacters(1, '');