document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // MAPEAMENTO DOS DIRETORES
    // ==========================================
    const directorNames = {
        "andre-chitas": "André Chitas",
        "goncalo-xz": "Gonçalo Xz",
        "francisco-ramalho": "Francisco Ramalho"
    };

    // Variável que vai guardar os vídeos carregados do Decap CMS
    let videoData = [];

    // ==========================================
    // ELEMENTOS
    // ==========================================
    const submenu = document.getElementById("directors-submenu");
    const menuBgVideo = document.getElementById("menu-bg-video");
    const directorView = document.getElementById("director-view");
    const mainIframeWrapper = document.getElementById("main-iframe-wrapper");
    const mainDirName = document.getElementById("main-dir-name");
    const mainBrandName = document.getElementById("main-brand-name");
    const carouselTrack = document.getElementById("director-carousel-track");
    const directorLinks = document.querySelectorAll(".director-link");
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");
    const backToMenuBtn = document.getElementById("back-to-menu");

    let currentDirectorVideos = [];
    let carouselItems = [];
    let activeIframe = null;
    let carouselAnimId = null;
    let currentVideoIndex = 0;

    if (backToMenuBtn) backToMenuBtn.classList.add("is-hidden");

    // ==========================================
    // 1. IR BUSCAR OS DADOS AO DECAP CMS (JSON)
    // ==========================================
    async function fetchVideos() {
        try {
            const response = await fetch('./content/videos.json');
            if (!response.ok) throw new Error("Ficheiro JSON não encontrado");
            
            const data = await response.json();
            
            // O Decap CMS guarda a lista dentro da chave "videos"
            videoData = data.videos || [];

            if (videoData.length === 0) return;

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
        
        function playRandomMenuBackground() {
            menuBgVideo.innerHTML = ""; 
            if(videoData.length === 0) return;
            const randomVideo = videoData[Math.floor(Math.random() * videoData.length)];
            const iframe = document.createElement("iframe");
            iframe.src = `https://player.vimeo.com/video/${randomVideo.id}?background=1&autoplay=1&loop=1&muted=1&api=1&controls=0`;
            iframe.setAttribute("frameborder", "0");
            iframe.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
            menuBgVideo.appendChild(iframe);
        }
        playRandomMenuBackground();

        function startDirectorView(directorId) {
            currentDirectorVideos = videoData.filter(v => v.director === directorId);
            if (currentDirectorVideos.length === 0) return;

            carouselTrack.innerHTML = "";
            carouselItems = [];
            if (activeIframe) activeIframe.remove();

            currentDirectorVideos.forEach((video, index) => {
                const item = document.createElement("div");
                item.classList.add("carousel-item");
                
                const img = document.createElement("img");
                // Usa a miniatura do JSON (se existir no CMS) ou puxa do Vimeo automaticamente
                img.src = video.Thumb || `https://vumbnail.com/${video.id}.jpg`;
                img.classList.add("poster-preview");
                item.appendChild(img);
                
                item.addEventListener("click", () => {
                    updateMainVideo(index);
                    snapCarouselTo(index);
                });

                carouselTrack.appendChild(item);
                carouselItems.push(item);
            });

            if (currentDirectorVideos.length > 1) {
                prevBtn.classList.remove("hidden");
                nextBtn.classList.remove("hidden");
            } else {
                prevBtn.classList.add("hidden");
                nextBtn.classList.add("hidden");
            }

            gsap.to([submenu, menuBgVideo], {
                opacity: 0,
                duration: 0.5,
                onComplete: () => {
                    submenu.style.display = "none";
                    menuBgVideo.style.display = "none";
                    
                    directorView.classList.add("active");
                    if (backToMenuBtn) backToMenuBtn.classList.remove("is-hidden");

                    initCarousel();
                    updateMainVideo(0);
                    snapCarouselTo(0);
                }
            });
        }

        backToMenuBtn.addEventListener("click", () => {
            gsap.to(directorView, {
                opacity: 0,
                duration: 0.4,
                onComplete: () => {
                    directorView.classList.remove("active");
                    directorView.style.opacity = 1; 
                    
                    if (backToMenuBtn) backToMenuBtn.classList.add("is-hidden");

                    if (activeIframe) {
                        activeIframe.remove();
                        activeIframe = null;
                    }

                    submenu.style.display = "flex";
                    menuBgVideo.style.display = "block";
                    playRandomMenuBackground(); 

                    gsap.to([submenu, menuBgVideo], {
                        opacity: 1,
                        duration: 0.5
                    });
                }
            });
        });

        function updateMainVideo(index) {
            if (index < 0 || index >= currentDirectorVideos.length) return;
            
            currentVideoIndex = index; 

            const video = currentDirectorVideos[index];
            const dirName = directorNames[video.director] || video.director;
            
            mainDirName.innerText = dirName;
            mainBrandName.innerText = video.brand;

            if (activeIframe) activeIframe.remove();
            
            const iframe = document.createElement("iframe");
            iframe.src = `https://player.vimeo.com/video/${video.id}?background=1&autoplay=1&loop=1&muted=1&api=1&controls=0`;
            iframe.setAttribute("frameborder", "0");
            iframe.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
            
            mainIframeWrapper.appendChild(iframe);
            activeIframe = iframe;

            carouselItems.forEach((item, i) => {
                if (i === index) item.classList.add("active-item");
                else item.classList.remove("active-item");
            });
        }

        prevBtn.addEventListener("click", () => {
            let newIndex = currentVideoIndex - 1;
            if (newIndex < 0) newIndex = currentDirectorVideos.length - 1;
            updateMainVideo(newIndex);
            snapCarouselTo(newIndex);
        });

        nextBtn.addEventListener("click", () => {
            let newIndex = currentVideoIndex + 1;
            if (newIndex >= currentDirectorVideos.length) newIndex = 0;
            updateMainVideo(newIndex);
            snapCarouselTo(newIndex);
        });

        window.addEventListener("keydown", (e) => {
            if (!directorView.classList.contains("active")) return;
            if (e.key === "ArrowLeft") prevBtn.click();
            if (e.key === "ArrowRight") nextBtn.click();
        });

        // ==========================================
        // LÓGICA DO CARROSSEL
        // ==========================================
        let carouselCurrentScroll = 0;
        let carouselTargetScroll = 0;

        function getCarouselStep() {
            return window.innerWidth * 0.11; 
        }

        function snapCarouselTo(index) {
            const step = getCarouselStep();
            const n = carouselItems.length;
            if (n === 0) return;

            const totalLoop = n * step;
            const currentScroll = carouselCurrentScroll;
            
            const currentBase = Math.floor(currentScroll / totalLoop) * totalLoop;
            const currentPosInLoop = currentScroll - currentBase;
            
            let targetPosInLoop = index * step;
            let diff = targetPosInLoop - currentPosInLoop;
            
            if (diff > totalLoop / 2) {
                diff -= totalLoop;
            } else if (diff < -totalLoop / 2) {
                diff += totalLoop;
            }
            
            carouselTargetScroll = currentScroll + diff;
        }

        function initCarousel() {
            if (carouselAnimId) cancelAnimationFrame(carouselAnimId);
            
            carouselCurrentScroll = 0;
            carouselTargetScroll = 0;
            
            const step = getCarouselStep();
            const n = carouselItems.length;
            const T = n * step; 

            function render() {
                carouselCurrentScroll += (carouselTargetScroll - carouselCurrentScroll) * 0.08;

                if (Math.abs(carouselCurrentScroll) > T * 10) {
                    const shift = Math.floor(carouselCurrentScroll / T) * T;
                    carouselCurrentScroll -= shift;
                    carouselTargetScroll -= shift;
                }

                carouselItems.forEach((item, i) => {
                    let x = (i * step) - carouselCurrentScroll;
                    x = ((x + T / 2) % T + T) % T - T / 2;

                    const absX = Math.abs(x);
                    const norm = absX / step; 
                    
                    if (norm > 1.5) {
                        item.style.display = 'none'; 
                    } else {
                        item.style.display = 'block';
                        const scale = Math.max(0.7, 1 - (norm * 0.3)); 
                        const zIndex = Math.round(100 - norm * 10);
                        
                        item.style.transform = `translate(-50%, -50%) translateX(${x * 0.85}px) scale(${scale})`;
                        item.style.zIndex = zIndex;
                        item.style.opacity = Math.max(0.4, 1 - (norm * 0.6));
                    }
                });

                carouselAnimId = requestAnimationFrame(render);
            }
            
            render();
        }

        // ==========================================
        // CLICKS NOS NOMES DOS DIRETORES
        // ==========================================
        directorLinks.forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                const directorId = link.dataset.director;
                startDirectorView(directorId);
            });
        });

        // ==========================================
        // MODAL DO PLAYER
        // ==========================================
        const videoModal = document.getElementById("video-modal");
        const videoModalWrapper = document.getElementById("video-modal-wrapper");
        const videoModalClose = document.getElementById("video-modal-close");
        const videoClickOverlay = document.getElementById("video-click-overlay");
        const videoInfoCenter = document.getElementById("video-info-center");

        function openFullscreenVideo() {
            if (!currentDirectorVideos[currentVideoIndex]) return;
            const videoId = currentDirectorVideos[currentVideoIndex].id;
            
            videoModalWrapper.innerHTML = `<iframe src="https://player.vimeo.com/video/${videoId}?autoplay=1&muted=0&controls=1" allow="autoplay; fullscreen; picture-in-picture" frameborder="0" allowfullscreen></iframe>`;
            videoModal.classList.add("is-open");
        }

        function closeFullscreenVideo() {
            videoModalWrapper.innerHTML = ""; 
            videoModal.classList.remove("is-open");
        }

        videoClickOverlay.addEventListener("click", openFullscreenVideo);
        
        if(videoInfoCenter) {
            videoInfoCenter.addEventListener("click", openFullscreenVideo);
        }
        
        videoModalClose.addEventListener("click", closeFullscreenVideo);
        videoModal.addEventListener("click", (e) => {
            if (e.target === videoModal || e.target === videoModalWrapper) {
                closeFullscreenVideo();
            }
        });
    }

    // Executa a busca de dados
    fetchVideos();
});