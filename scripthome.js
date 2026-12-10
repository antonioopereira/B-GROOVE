document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // MAPEAMENTO DOS DIRETORES
    // ==========================================
    const directorNames = {
        "andre-chitas": "André Chitas",
        "goncalo-xz": "Gonçalo Xz",
        "francisco-ramalho": "Francisco Ramalho"
    };

    // Variável que vai guardar os vídeos carregados do CMS
    let videoData = [];

    // ==========================================
    // ELEMENTOS
    // ==========================================
    const menuBgVideo = document.getElementById("menu-bg-video");
    const mainDirName = document.getElementById("main-dir-name");
    const mainBrandName = document.getElementById("main-brand-name");
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");

    let currentVideoIndex = 0;
    let autoPlayTimer;
    let isAnimating = false;

    // ==========================================
    // 1. IR BUSCAR OS DADOS AO CMS (JSON)
    // ==========================================
    async function fetchVideos() {
        try {
            // Procura o ficheiro gerado pelo CMS
            const response = await fetch('./content/videos.json');
            if (!response.ok) throw new Error("Ficheiro JSON não encontrado");
            
            const data = await response.json();
            
            // O CMS guarda a lista dentro da chave "videos"
            videoData = data.videos || [];

            if (videoData.length === 0) {
                console.warn("Nenhum vídeo encontrado no ficheiro JSON.");
                return;
            }

            // Se houver vídeos, inicia a aplicação
            initApp();

        } catch (error) {
            console.error("Erro ao carregar vídeos do CMS:", error);
        }
    }

    // ==========================================
    // 2. LÓGICA DO SITE (Corre após o fetch)
    // ==========================================
    function initApp() {
        
        function shuffleArray(array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]]; 
            }
            return array;
        }
        shuffleArray(videoData);

        menuBgVideo.style.transition = "opacity 0.5s ease";
        mainDirName.style.transition = "opacity 0.5s ease, transform 0.5s ease";
        mainBrandName.style.transition = "opacity 0.5s ease, transform 0.5s ease";

        function startAutoPlay() {
            clearInterval(autoPlayTimer); 
            autoPlayTimer = setInterval(() => {
                if (!isAnimating) updateHomeVideo(currentVideoIndex + 1);
            }, 10000); // 10 segundos de tempo entre vídeos
        }

        function updateHomeVideo(index) {
            if (isAnimating) return; 
            isAnimating = true;

            if (index < 0) index = videoData.length - 1;
            if (index >= videoData.length) index = 0;
            
            currentVideoIndex = index;
            const video = videoData[index];
            const dirName = directorNames[video.director] || video.director;

            mainDirName.style.opacity = "0";
            mainBrandName.style.opacity = "0";
            mainDirName.style.transform = "translateX(-50px)";
            mainBrandName.style.transform = "translateX(-50px)";
            menuBgVideo.style.opacity = "0";

            setTimeout(() => {
                menuBgVideo.innerHTML = ""; 
                const iframe = document.createElement("iframe");
                iframe.src = `https://player.vimeo.com/video/${video.id}?background=1&autoplay=1&loop=1&muted=1&api=1&controls=0`;
                iframe.setAttribute("frameborder", "0");
                iframe.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
                menuBgVideo.appendChild(iframe);

                mainDirName.innerText = dirName;
                mainBrandName.innerText = video.brand;

                mainDirName.style.transition = "none";
                mainBrandName.style.transition = "none";
                mainDirName.style.transform = "translateX(50px)";
                mainBrandName.style.transform = "translateX(50px)";
                void mainDirName.offsetWidth;

                menuBgVideo.style.transition = "opacity 0.6s ease";
                mainDirName.style.transition = "opacity 0.6s ease, transform 0.6s ease";
                mainBrandName.style.transition = "opacity 0.6s ease, transform 0.6s ease";

                menuBgVideo.style.opacity = "1";
                mainDirName.style.opacity = "1";
                mainBrandName.style.opacity = "1";
                mainDirName.style.transform = "translateX(0)";
                mainBrandName.style.transform = "translateX(0)";

                setTimeout(() => { 
                    isAnimating = false; 
                    mainDirName.style.transform = "";
                    mainBrandName.style.transform = "";
                }, 600);
            }, 500); 
        }

        prevBtn.addEventListener("click", () => { updateHomeVideo(currentVideoIndex - 1); startAutoPlay(); });
        nextBtn.addEventListener("click", () => { updateHomeVideo(currentVideoIndex + 1); startAutoPlay(); });

        window.addEventListener("keydown", (e) => {
            const navOverlay = document.getElementById("nav-overlay");
            if (navOverlay && navOverlay.classList.contains("is-open")) return; 
            if (e.key === "ArrowLeft") prevBtn.click();
            if (e.key === "ArrowRight") nextBtn.click();
        });

        updateHomeVideo(0);
        startAutoPlay(); 

        // ==========================================
        // MODAL DO PLAYER
        // ==========================================
        const videoModal = document.getElementById("video-modal");
        const videoModalWrapper = document.getElementById("video-modal-wrapper");
        const videoModalClose = document.getElementById("video-modal-close");
        const videoClickOverlay = document.getElementById("video-click-overlay");
        const videoInfoCenter = document.getElementById("video-info-center");

        function openFullscreenVideo() {
            if (!videoData[currentVideoIndex]) return;
            clearInterval(autoPlayTimer); 
            const videoId = videoData[currentVideoIndex].id;
            videoModalWrapper.innerHTML = `<iframe src="https://player.vimeo.com/video/${videoId}?autoplay=1&muted=0&controls=1" allow="autoplay; fullscreen; picture-in-picture" frameborder="0" allowfullscreen></iframe>`;
            videoModal.classList.add("is-open");
        }

        function closeFullscreenVideo() {
            videoModalWrapper.innerHTML = ""; 
            videoModal.classList.remove("is-open");
            startAutoPlay(); 
        }

        videoClickOverlay.addEventListener("click", openFullscreenVideo);
        if(videoInfoCenter) videoInfoCenter.addEventListener("click", openFullscreenVideo);
        videoModalClose.addEventListener("click", closeFullscreenVideo);
        videoModal.addEventListener("click", (e) => {
            if (e.target === videoModal || e.target === videoModalWrapper) closeFullscreenVideo();
        });
    }

    // Executa a busca de dados
    fetchVideos();
});
