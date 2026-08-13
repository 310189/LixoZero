const hamburger = document.getElementById('hamburger');
const nav = document.getElementById('nav');
const header = document.getElementById('header');
const logoImg = document.getElementById('logo-img');
const navLinks = document.querySelectorAll('#nav ul li a');
const btnToggleNight = document.getElementById('btn-toggle-night');

// --- VARIÁVEIS E ESTADO DE LOGIN ---
let isLoggedIn = false;
const USUARIO_PADRAO = 'teste';
const SENHA_PADRAO = '123';

const btnLoginLogout = document.getElementById('btn-login-logout');
const loginModal = document.getElementById('login-modal');
const closeLoginModal = document.getElementById('close-login-modal');
const loginForm = document.getElementById('login-form');
const btnCadastroRedirect = document.getElementById('btn-cadastro-redirect');
const loginUsernameInput = document.getElementById('login-username');
// ----------------------------------------

hamburger.addEventListener('click', () => {
  const expanded = hamburger.getAttribute('aria-expanded') === 'true';
  hamburger.setAttribute('aria-expanded', !expanded);
  nav.classList.toggle('open');
});
hamburger.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' ') { e.preventDefault(); hamburger.click(); } });

// Scroll - muda header, logo e links
window.addEventListener('scroll', () => {
  const isNightMode = document.body.classList.contains('night');
  if(window.scrollY > 50) {
    header.classList.add('scrolled');
    // Força a imagem do logo a ser branca (laranja.png para o modo dark/scrolled)
    logoImg.src = "img/lixozero-laranja.png"; 
    
    // Cores dos links: Branco no modo scrolled
    navLinks.forEach(link => link.style.color = "white");
    btnLoginLogout.style.color = "white"; 
  } else {
    header.classList.remove('scrolled');
    
    // Cores dos links e logo:
    // Se estiver no modo noturno, mantém a imagem laranja e os links brancos/cinza.
    if (isNightMode) {
        logoImg.src = "img/lixozero-laranja.png";
        navLinks.forEach(link => link.style.color = "white"); // Mantém branco/cinza
        btnLoginLogout.style.color = "white";
    } else {
        // Se estiver no modo dia, usa a imagem preta e links pretos.
        logoImg.src = "img/lixozero.png";
        navLinks.forEach(link => link.style.color = "black");
        btnLoginLogout.style.color = "black";
    }
  }
});

document.getElementById('btn-ver-mapa').addEventListener('click', () => {
  document.getElementById('mapa').scrollIntoView({ behavior: 'smooth' });
});

const map = L.map('map').setView([-23.55052, -46.633308], 12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const pontosLixo = [
  { coords: [-23.5475, -46.6361], desc: 'Ponto de lixo próximo ao metrô São Bento' },
  { coords: [-23.5558, -46.6396], desc: 'Acúmulo de lixo no Parque da Luz' },
  { coords: [-23.5586, -46.6412], desc: 'Lixo acumulado na praça Roosevelt' }
];
pontosLixo.forEach(p => L.marker(p.coords).addTo(map).bindPopup(`<b>${p.desc}</b>`));

// --- FUNÇÃO PARA ATUALIZAR O ESTADO E O BOTÃO DE LOGIN ---
function updateLoginState(loggedIn) {
    isLoggedIn = loggedIn;
    if (isLoggedIn) {
        btnLoginLogout.textContent = 'Logout';
        alert('Login realizado com sucesso! Agora você pode adicionar pontos.');
    } else {
        btnLoginLogout.textContent = 'Login';
        alert('Logout realizado.');
        // Se estiver no modo de adicionar ponto e fizer logout, desliga o modo.
        if (modoAdicionar) {
            modoAdicionar = false;
            btnAdicionarPonto.textContent = 'Adicionar Ponto de Lixo';
            btnAdicionarPonto.style.background = '#d35400';
            if(marcadorTemp){ map.removeLayer(marcadorTemp); marcadorTemp=null; }
            popupForm.style.display = 'none';
            map.getContainer().classList.remove('map-adding'); // Remove cursor mira
        }
    }
    loginModal.style.display = 'none';
}

// --- CONTROLE DO MODAL DE LOGIN/LOGOUT ---
btnLoginLogout.addEventListener('click', () => {
    if (isLoggedIn) {
        // Se já está logado, faz logout
        updateLoginState(false);
    } else {
        // Se não está logado, abre o modal de login
        loginModal.style.display = 'block';
        loginUsernameInput.focus(); // Melhoria A11Y: Foca no primeiro input
    }
});

closeLoginModal.addEventListener('click', () => {
    loginModal.style.display = 'none';
});

// Fecha o modal ao clicar fora dele
window.addEventListener('click', (event) => {
    if (event.target == loginModal) {
        loginModal.style.display = 'none';
    }
});

// Lógica de verificação do formulário de login
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = loginUsernameInput.value;
    const password = document.getElementById('login-password').value;

    // Simulação de verificação de credenciais
    if (username === USUARIO_PADRAO && password === SENHA_PADRAO) {
        updateLoginState(true);
    } else {
        alert('Credenciais incorretas. Tente novamente. (Usuário: teste, Senha: 123)');
    }
});

// ----------------------------------------


// Adicionar pontos
let modoAdicionar=false, marcadorTemp=null;
const btnAdicionarPonto = document.getElementById('btn-adicionar-ponto');
const popupForm = document.getElementById('popup-form');
const inputDesc = document.getElementById('desc-ponto');
const btnCancelar = document.getElementById('btn-cancelar-ponto');
const btnSalvar = document.getElementById('btn-salvar-ponto');

// --- VERIFICAÇÃO DE LOGIN E CONTROLE DO CURSOR ---
btnAdicionarPonto.addEventListener('click', () => {
    if (!isLoggedIn) {
        alert('Você precisa estar logado para adicionar um ponto de lixo. Por favor, faça login.');
        loginModal.style.display = 'block'; 
        loginUsernameInput.focus();
        return; 
    }

    modoAdicionar = !modoAdicionar;
    if(modoAdicionar) {
        btnAdicionarPonto.textContent = 'Clique no mapa para adicionar';
        btnAdicionarPonto.style.background = '#27ae60'; 
        alert('Modo adição ativado: clique no mapa para adicionar um ponto de lixo.');
        map.getContainer().classList.add('map-adding'); // Adiciona cursor mira
    } else {
        btnAdicionarPonto.textContent = 'Adicionar Ponto de Lixo';
        btnAdicionarPonto.style.background = '#d35400'; 
        popupForm.style.display = 'none';
        if(marcadorTemp){ map.removeLayer(marcadorTemp); marcadorTemp=null; }
        map.getContainer().classList.remove('map-adding'); // Remove cursor mira
    }
});
// -----------------------------------------------------------------------

map.on('click', e => {
  if(!modoAdicionar) return; 

  if(marcadorTemp) map.removeLayer(marcadorTemp);
  marcadorTemp = L.marker(e.latlng).addTo(map);
  const pos = map.latLngToContainerPoint(e.latlng);
  
  popupForm.style.left = (pos.x + 10) + 'px';
  popupForm.style.top = (pos.y - popupForm.offsetHeight - 10) + 'px';
  popupForm.style.display = 'block';
  inputDesc.value = '';
  inputDesc.focus();
});

btnCancelar.addEventListener('click', () => {
  if(marcadorTemp) { map.removeLayer(marcadorTemp); marcadorTemp=null; }
  popupForm.style.display = 'none';
  modoAdicionar = false;
  btnAdicionarPonto.textContent = 'Adicionar Ponto de Lixo';
  btnAdicionarPonto.style.background = '#d35400';
  map.getContainer().classList.remove('map-adding'); // Remove cursor mira ao cancelar
});

btnSalvar.addEventListener('click', () => {
  const desc = inputDesc.value.trim();
  if(!desc){ alert('Por favor, insira uma descrição.'); return; }
  if(marcadorTemp){ 
    marcadorTemp.bindPopup(`<b>${desc}</b>`).openPopup(); 
    marcadorTemp=null; 
  }
  
  popupForm.style.display = 'none';
  modoAdicionar = false;
  btnAdicionarPonto.textContent = 'Adicionar Ponto de Lixo';
  btnAdicionarPonto.style.background = '#d35400';
  alert('Ponto de lixo adicionado com sucesso!');
  map.getContainer().classList.remove('map-adding'); // Remove cursor mira ao salvar
});

// Modo noturno toggle
btnToggleNight.addEventListener('click', () => {
  document.body.classList.toggle('night');
  if(document.body.classList.contains('night')) {
    btnToggleNight.textContent='☀️';
    // Garante que o logo mude para laranja no modo night se não estiver scrolled
    if (window.scrollY <= 50) {
        logoImg.src = "img/lixozero-laranja.png";
    }
  }
  else {
    btnToggleNight.textContent='🌙';
    // Garante que o logo mude para preto no modo dia se não estiver scrolled
    if (window.scrollY <= 50) {
        logoImg.src = "img/lixozero.png";
    }
  }
});



// --- LÓGICA DO CARROSSEL DE IMAGENS NA SEÇÃO SOBRE ---


const track = document.getElementById('sobre-carousel-track');

const slides = track ? track.children : [];
const prevButton = document.getElementById('carousel-prev');
const nextButton = document.getElementById('carousel-next');
const dotsContainer = document.getElementById('carousel-dots');
let currentSlide = 0;
const slideCount = slides.length; 


function moveToSlide(index) {
    currentSlide = (index + slideCount) % slideCount; 

    if (currentSlide < 0) {
        currentSlide += slideCount;
    }
    updateCarousel();
}

function updateCarousel() {
    if (!track) return; 
    
    
    const offset = -currentSlide * 100;
    track.style.transform = `translateX(${offset}%)`;

    // Atualiza os dots (se existirem)
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
}


// 2. Inicialização e Event Listeners

if (slideCount > 0) { // Apenas inicializa se houver slides
    
    // Cria os indicadores (dots)
    Array.from(slides).forEach((_, index) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => moveToSlide(index));
        if(dotsContainer) dotsContainer.appendChild(dot);
    });

    // Eventos dos botões
    if(prevButton) prevButton.addEventListener('click', () => {
        moveToSlide(currentSlide - 1);
    });

    if(nextButton) nextButton.addEventListener('click', () => {
        moveToSlide(currentSlide + 1);
    });

    // Garante que o carrossel se atualize em mudanças na janela
    window.addEventListener('resize', updateCarousel);

    // Inicia o carrossel na primeira imagem
    updateCarousel();
}