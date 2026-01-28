document.addEventListener("DOMContentLoaded", function() {
    // BAGIAN 1: FITUR DASAR (NAVIGASI, SEARCH, ANIMASI, MODAL)
    // --- 1. NAVIGASI AKTIF ---
    const currentLocation = location.href;
    const menuItem = document.querySelectorAll('.navbar-nav .nav-link');
    const menuLength = menuItem.length;
    for (let i = 0; i < menuLength; i++) {
        if (menuItem[i].href === currentLocation) {
            menuItem[i].classList.add("active");
        }
    }

    // --- 2. POP UP DAFTAR (PROMOSI) ---
    const formPromo = document.getElementById('promoForm'); 
    if (formPromo) {
        formPromo.addEventListener('submit', function(e) {
            e.preventDefault(); 
            Swal.fire({
                title: 'Berhasil Terkirim!',
                text: 'Data usaha Anda sedang kami verifikasi. Tim kami akan menghubungi via WhatsApp.',
                icon: 'success',
                confirmButtonColor: '#A65A31',
                confirmButtonText: 'Mantap!',
                background: '#FFF8E7',
                color: '#5A3A22'
            });
            this.reset(); 
        });
    }

    // --- 3. FITUR PENCARIAN & VOICE SEARCH ---
    const searchInput = document.getElementById('inputPencarian');
    const items = document.querySelectorAll('.search-item');
    const micIcon = document.querySelector('.search-mic-icon');

    if (searchInput) {
        searchInput.addEventListener('keyup', function(e) {
            filterMenu(e.target.value);
        });
    }

    if (micIcon && searchInput) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.lang = 'id-ID';
            recognition.continuous = false;

            micIcon.addEventListener('click', function() {
                try {
                    recognition.start();
                    micIcon.style.color = 'red';
                    micIcon.classList.add('fa-beat');
                } catch (error) {
                    console.log("Voice search error:", error);
                }
            });

            recognition.onresult = function(event) {
                let transcript = event.results[0][0].transcript;
                transcript = transcript.replace(/\.$/, ""); 
                searchInput.value = transcript;
                filterMenu(transcript);
                micIcon.style.color = '#5A3A22'; 
                micIcon.classList.remove('fa-beat');
            };
        } else {
            micIcon.addEventListener('click', function() {
                alert("Browser ini tidak mendukung fitur Voice Search. Coba pakai Google Chrome.");
            });
        }
    }

    function filterMenu(term) {
        term = term.toLowerCase();
        items.forEach(function(item) {
            const text = item.textContent.toLowerCase();
            if (text.includes(term)) {
                // Pastikan kita menghormati filter "Hanya Buka" jika sedang aktif
                const btnFilter = document.getElementById('btnFilterOpen');
                if (btnFilter && btnFilter.classList.contains('active') && item.classList.contains('is-closed')) {
                    item.style.display = 'none';
                } else {
                    item.style.display = 'block';
                    setTimeout(() => item.classList.add('active'), 50);
                }
            } else {
                item.style.display = 'none';
            }
        });
    }

    // --- 4. ANIMASI SCROLL ---
    const animatableElements = document.querySelectorAll('.kuliner-card-wrapper, .promo-container, .hero-small-images img, .benefit-card');
    const observerOptions = { threshold: 0.15 };
    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('active'); 
                    entry.target.style.opacity = "1";
                    entry.target.style.transform = "translateY(0)";
                }, index * 50); 
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatableElements.forEach(el => {
        el.style.opacity = "0";
        el.style.transform = "translateY(30px)";
        el.style.transition = "all 0.6s ease-out";
        scrollObserver.observe(el);
    });

    // --- 5. FITUR POP-UP MENU (MODAL) ---
    const menuModalElement = document.getElementById('menuModal');
    if (menuModalElement) {
        const menuModal = new bootstrap.Modal(menuModalElement);
        const btnDetails = document.querySelectorAll('.btn-detail');

        btnDetails.forEach(btn => {
            btn.addEventListener('click', function() {
                const card = this.closest('.kuliner-card-wrapper');
                const title = card.querySelector('.card-food-title').innerText;
                const shop = card.querySelector('.card-shop-name').innerText;
                const imageSrc = card.querySelector('.kuliner-img-circle').src;
                const menuList = this.getAttribute('data-menu');
                const jamBuka = this.getAttribute('data-jam');

                document.getElementById('modalTitle').innerText = title;
                document.getElementById('modalShop').innerText = shop;
                document.getElementById('modalImage').src = imageSrc;
                document.getElementById('modalMenu').innerHTML = menuList;
                document.getElementById('modalJam').innerHTML = '<i class="far fa-clock me-2"></i>' + jamBuka;

                menuModal.show();
            });
        });
    }

    // BAGIAN 2: FITUR TAMBAHAN A++ (STATUS, FILTER & GACHA CERDAS)

    // --- 6. STATUS BUKA/TUTUP & FILTER (DIGABUNGKAN) ---
    const detailButtons = document.querySelectorAll('.btn-detail');
    const btnFilter = document.getElementById('btnFilterOpen'); // Tombol Filter Baru
    const now = new Date();
    const currentHour = now.getHours(); 

    // Loop setiap item untuk cek jam buka
    detailButtons.forEach(button => {
        const jamString = button.getAttribute('data-jam');
        let isOpen = false;

        // Logika Matematika Jam
        if (jamString && jamString.includes("24 Jam")) {
            isOpen = true;
        } else if (jamString) {
            const matches = jamString.match(/(\d{2})\./g); 
            if (matches && matches.length >= 2) {
                const openHour = parseInt(matches[0].replace('.', '')); 
                let closeHour = parseInt(matches[1].replace('.', '')); 

                if (closeHour < openHour) closeHour += 24; // Handle lewat tengah malam
                
                let checkHour = currentHour;
                if (checkHour < openHour && closeHour > 24) checkHour += 24; 

                if (checkHour >= openHour && checkHour < closeHour) {
                    isOpen = true;
                }
            }
        }

        const cardWrapper = button.closest('.kuliner-card-wrapper');
        // Ambil elemen parent kolom (search-item) untuk keperluan filter
        const parentCol = button.closest('.search-item');

        if (cardWrapper && parentCol) {
            const badge = document.createElement('div');
            badge.classList.add('status-badge');
            
            if (isOpen) {
                badge.classList.add('status-open');
                badge.innerHTML = '<i class="fas fa-door-open"></i> BUKA';
                // Penanda untuk filter: Toko ini BUKA
                parentCol.classList.add('is-open'); 
            } else {
                badge.classList.add('status-closed');
                badge.innerHTML = '<i class="fas fa-door-closed"></i> TUTUP';
                const img = cardWrapper.querySelector('img');
                if(img) img.style.filter = "grayscale(100%)";
                // Penanda untuk filter: Toko ini TUTUP
                parentCol.classList.add('is-closed'); 
            }
            cardWrapper.appendChild(badge);
        }
    });

    // Event Listener Tombol Filter
    if (btnFilter) {
        btnFilter.addEventListener('click', function() {
            this.classList.toggle('active'); // Ubah warna tombol
            const isActive = this.classList.contains('active');
            
            // Loop semua item untuk di-hide/show
            items.forEach(item => {
                if (isActive) {
                    // Jika Filter ON: Sembunyikan yang tutup
                    if (item.classList.contains('is-closed')) {
                        item.style.display = 'none';
                    }
                } else {
                    // Jika Filter OFF: Tampilkan lagi (sesuai pencarian)
                    if(searchInput.value === '') {
                         item.style.display = 'block';
                    } else {
                        // Jika ada teks di search box, jalankan ulang filter search
                        filterMenu(searchInput.value);
                    }
                }
            });

            // Ubah teks tombol biar interaktif
            if (isActive) {
                this.innerHTML = '<i class="fas fa-check-circle"></i> Menampilkan yang Buka';
            } else {
                this.innerHTML = '<i class="far fa-clock"></i> Hanya yang Buka Sekarang';
            }
        });
    }

    // --- 7. GACHA KULINER KONTEKSTUAL (SESUAI HALAMAN) ---
    
    const path = window.location.pathname;
    let gachaPool = [];
    let pageCategory = "";

    // DATABASE GACHA
    const foodItems = [
        { name: "Soto Medan", loc: "Soto Kawan Lama", img: "images/soto-medan.jpg.jpg" },
        { name: "Mie Bangladesh", loc: "Warkop Agam", img: "images/mie-bangladesh.jpg" },
        { name: "Bihun Bebek", loc: "Bihun Bebek Asie", img: "images/bihun-bebek.jpg" },
        { name: "Sate Memeng", loc: "Sate Memeng", img: "images/sate-daging.jpg" },
        { name: "Lontong Medan", loc: "Lontong Kak Lin", img: "images/lontong-medan.jpg.jpg" },
        { name: "Mie Aceh", loc: "Titi Bobrok", img: "images/mie-aceh.jpg" },
        { name: "Babi Panggang", loc: "Tessalonika", img: "images/babi-panggang.jpg" },
        { name: "Nasi Goreng", loc: "Pemuda", img: "images/nasi-goreng.jpg" }
    ];

    const drinkItems = [
        { name: "Jus Martabe", loc: "Jus True", img: "images/jus-martabe,jpg.jpg" },
        { name: "Alpukat Kocok", loc: "Bu Iyah", img: "images/alpukat-kocok.jpg" },
        { name: "Kopi Mandailing", loc: "Mandheling Coffee", img: "images/kopi-mandailing.jpg" },
        { name: "Badak", loc: "Pematang Siantar", img: "images/badak.jpg" },
        { name: "Es Campur", loc: "Amo", img: "images/es-campur.jpg" },
        { name: "Avocado Coffee", loc: "Macehat", img: "images/avocado-coffee.jpg" },
        { name: "Teh Susu Telur", loc: "Pak Haji", img: "images/teh-susu-telor.jpg" },
        { name: "Sirup Markisa", loc: "Pohon Pinang", img: "images/sirup-markisah.jpg" }
    ];

    const dessertItems = [
        { name: "Bika Ambon", loc: "Ahun", img: "images/bika-ambon.jpg.jpg" },
        { name: "Bolu Meranti", loc: "Meranti", img: "images/bolu-meranti.jpg" },
        { name: "Pancake Durian", loc: "Ucok Durian", img: "images/pancake-durian.jpg" },
        { name: "Lapis Legit", loc: "Zulaikha", img: "images/lapis-legit.jpg" },
        { name: "Ombus Ombus", loc: "No. 1", img: "images/ombus.jpg" },
        { name: "Es Krim Ria", loc: "Restoran Ria", img: "images/es-krim-ria.jpg" },
        { name: "Martabak Piring", loc: "Murni", img: "images/martabak-piring.jpg" },
        { name: "Rujak Kolam", loc: "Takana Juo", img: "images/rujak-kolam.jpg" }
    ];

    // Deteksi Halaman untuk Gacha
    if (path.includes("makanan.html")) {
        gachaPool = foodItems;
        pageCategory = "Makanan";
    } else if (path.includes("minuman.html")) {
        gachaPool = drinkItems;
        pageCategory = "Minuman";
    } else if (path.includes("dessert.html")) {
        gachaPool = dessertItems;
        pageCategory = "Dessert";
    }

    // Render Tombol Gacha
    if (gachaPool.length > 0) {
        
        const gachaBtn = document.createElement('div');
        gachaBtn.className = 'gacha-btn'; 
        gachaBtn.innerHTML = `
            <i class="fas fa-dice"></i>
            <div class="gacha-tooltip">Acak ${pageCategory}?</div>
        `;
        document.body.appendChild(gachaBtn);

        gachaBtn.addEventListener('click', function() {
            let timerInterval;
            Swal.fire({
                title: `Mengocok ${pageCategory}...`,
                html: 'Mencari takdir perut Anda! 🎲',
                timer: 2000,
                timerProgressBar: true,
                didOpen: () => {
                    Swal.showLoading();
                },
                willClose: () => {
                    clearInterval(timerInterval);
                }
            }).then((result) => {
                if (result.dismiss === Swal.DismissReason.timer) {
                    const randomItem = gachaPool[Math.floor(Math.random() * gachaPool.length)];
                    
                    Swal.fire({
                        title: '🎉 Rekomendasi Untukmu! 🎉',
                        html: `
                            <div style="margin-top: 10px;">
                                <img src="${randomItem.img}" style="width: 150px; height: 150px; object-fit: cover; border-radius: 50%; border: 4px solid #A65A31; box-shadow: 0 5px 15px rgba(0,0,0,0.2);">
                                <h3 style="color: #A65A31; font-weight: bold; margin-top: 15px;">${randomItem.name}</h3>
                                <p style="color: #666; font-size: 1.1rem;">📍 ${randomItem.loc}</p>
                            </div>
                        `,
                        confirmButtonText: 'Cari di Daftar Menu 👇',
                        confirmButtonColor: '#A65A31',
                        showCancelButton: true,
                        cancelButtonText: 'Kocok Lagi 🔄',
                        background: '#FFF8E7',
                        color: '#5A3A22'
                    }).then((res) => {
                        if (res.isConfirmed) {
                            const searchBox = document.getElementById('inputPencarian');
                            if(searchBox) {
                                searchBox.value = randomItem.name;
                                filterMenu(randomItem.name);
                                Swal.fire({
                                    icon: 'success',
                                    title: 'Ditemukan!',
                                    text: 'Silakan lihat kartu yang tersisa di layar.',
                                    timer: 2000,
                                    showConfirmButton: false
                                });
                            }
                        } else if (res.dismiss === Swal.DismissReason.cancel) {
                            gachaBtn.click(); // Rekursif
                        }
                    });
                }
            });
        });
    }

});