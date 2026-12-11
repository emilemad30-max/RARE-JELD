// ================================================================================
// 1. إدارة تسجيل الدخول والخروج (Authentication)
// ================================================================================
document.addEventListener("DOMContentLoaded", function () {
    let registerItem = document.getElementById("registerItem");
    let loginItem = document.getElementById("loginItem");
    let logoutItem = document.getElementById("logoutItem");

    let isLogged = localStorage.getItem("islog") === "true";

    if (isLogged) {
        if (registerItem) registerItem.style.display = "none";
        if (loginItem) loginItem.style.display = "none";
        if (logoutItem) logoutItem.style.display = "block";
    } else {
        if (registerItem) registerItem.style.display = "block";
        if (loginItem) loginItem.style.display = "block";
        if (logoutItem) logoutItem.style.display = "none";
    }

    // إنشاء حساب جديد (Register)
    let registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", function (e) {
            e.preventDefault();

            let fullName = document.getElementById("namee").value.trim();
            let email = document.getElementById("emaill").value.trim();
            let password = document.getElementById("passwordd").value;

            if (!fullName || !email || !password) {
                alert("Please fill in all fields.");
                return;
            }

            localStorage.setItem("namee", fullName);
            localStorage.setItem("emaill", email);
            localStorage.setItem("passwordd", password);
            localStorage.setItem("islog", "true");

            alert("Registered successfully.");
            window.location.href = "index.html";
        });
    }

    // تسجيل الدخول (Login)
    let loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            let email2 = document.getElementById("email2").value.trim();
            let password2 = document.getElementById("password2").value;

            let savedEmail = localStorage.getItem("emaill");
            let savedPassword = localStorage.getItem("passwordd");

            if (savedEmail && email2 === savedEmail && password2 === savedPassword) {
                localStorage.setItem("islog", "true");
                alert("Logged in successfully.");
                window.location.href = "index.html";
            } else {
                alert("The data is incorrect or no account exists.");
            }
        });
    }

    // تسجيل الخروج (Logout)
    let logoutBtn = document.getElementById("Logout");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();
            localStorage.setItem("islog", "false");
            alert("Logged out successfully.");
            window.location.href = "index.html";
        });
    }
});

// ================================================================================
// 2. نظام السلة، الـ Navbar، المنتجات، والبحث
// ================================================================================
document.addEventListener("DOMContentLoaded", function () {
    // --- نظام السلة (Shopping Cart) ---
    let cart = JSON.parse(localStorage.getItem("rareJeldCart")) || [];
    let cartContainer = document.querySelector(".cart-items");
    let cartTotalElement = document.getElementById("cart-total");
    let cartCountElement = document.getElementById("cart-count");

    function saveCart() {
        localStorage.setItem("rareJeldCart", JSON.stringify(cart));
    }

    // إضافة منتج للسلة عند الضغط على Buy
    document.body.addEventListener("click", function (e) {
        let button = e.target.closest(".butbuy");

        if (button) {
            e.preventDefault();

            let islog = localStorage.getItem("islog");
            if (islog !== "true") {
                alert("You must log in or create an account first to complete the purchase.");
                window.location.href = "./login.html";
                return;
            }

            let name = button.getAttribute("data-name");
            let price = parseFloat(button.getAttribute("data-price")) || 0;
            let img = button.getAttribute("data-img");

            let existingItem = cart.find((item) => item.name === name);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ name, price, img, quantity: 1 });
            }

            saveCart();
            updateCartUI();

            let cartOffcanvasEl = document.getElementById("shoppingCartOffcanvas");
            if (cartOffcanvasEl) {
                let cartCanvas = bootstrap.Offcanvas.getOrCreateInstance(cartOffcanvasEl);
                cartCanvas.show();
            }
        }
    });

    // تحديث واجهة السلة
    function updateCartUI() {
        if (!cartContainer) return;
        cartContainer.innerHTML = "";
        let total = 0;
        let totalCount = 0;

        if (cart.length === 0) {
            cartContainer.innerHTML = `<p class="text-center text-white-50 my-4">Your cart is empty.</p>`;
            if (cartTotalElement) cartTotalElement.textContent = "0.00 EGP";
            if (cartCountElement) cartCountElement.textContent = "0";
            return;
        }

        cart.forEach((item, index) => {
            total += item.price * item.quantity;
            totalCount += item.quantity;

            let cartItemHTML = `
                <div class="cart-item d-flex align-items-center justify-content-between border-bottom py-3 text-white">
                    <div class="d-flex align-items-center">
                        <img src="${item.img}" alt="${item.name}" style="width: 70px; height: 60px; object-fit: cover" class="rounded me-2">
                        <div>
                            <h6 class="mb-1 fw-bold" style="font-size: 13px">${item.name}</h6>
                            <small class="text-white-50 d-block mb-1">${item.price} EGP</small>
                            <div class="input-group input-group-sm" style="width: 100px;">
                                <button class="btn btn-outline-light px-2" onclick="changeQuantity(${index}, -1)">-</button>
                                <span class="form-control text-center bg-dark text-white border-secondary px-1">${item.quantity}</span>
                                <button class="btn btn-outline-light px-2" onclick="changeQuantity(${index}, 1)">+</button>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline-danger ms-2 px-2 py-1" onclick="removeFromCart(${index})">
                        Cancel
                    </button>
                </div>
            `;
            cartContainer.innerHTML += cartItemHTML;
        });

        if (cartTotalElement) cartTotalElement.textContent = `${total.toLocaleString()} EGP`;
        if (cartCountElement) cartCountElement.textContent = totalCount;
    }

    window.changeQuantity = function (index, amount) {
        cart[index].quantity += amount;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        saveCart();
        updateCartUI();
    };

    window.removeFromCart = function (index) {
        cart.splice(index, 1);
        saveCart();
        updateCartUI();
    };

    // زرار إتمام الشراء (buying) -> بيمسح كل المنتجات من السلة ويصفرها
    window.checkCheckout = function () {
        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }
        alert("Purchase completed! Your cart is now empty.");
        cart = [];
        localStorage.removeItem("rareJeldCart");
        updateCartUI();

        let cartOffcanvasEl = document.getElementById("shoppingCartOffcanvas");
        if (cartOffcanvasEl) {
            let cartCanvas = bootstrap.Offcanvas.getOrCreateInstance(cartOffcanvasEl);
            cartCanvas.hide();
        }
    };

    updateCartUI();

    // --- إظهار وإخفاء مربع البحث ---
    let searchIcon = document.getElementById("searchIcon");
    let searchBoxContainer = document.getElementById("searchBoxContainer");
    let searchInput = document.getElementById("searchInput");

    if (searchIcon && searchBoxContainer) {
        searchIcon.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            searchBoxContainer.classList.toggle("d-none");
            if (!searchBoxContainer.classList.contains("d-none") && searchInput) {
                searchInput.focus();
            }
        });

        searchBoxContainer.addEventListener("click", function (e) {
            e.stopPropagation();
        });
    }

    document.addEventListener("click", function () {
        if (searchBoxContainer && !searchBoxContainer.classList.contains("d-none")) {
            searchBoxContainer.classList.add("d-none");
        }
    });

    // --- عرض المنتجات والبحث الفوري بالحرف ---
    let allApiProducts = [];
    let productsPageContainer = document.getElementById("parent2"); // خاص بـ 2.html
    let homeProductsContainer = document.getElementById("pro-con"); // خاص بـ index.html
    let bannerSection = document.querySelector(".sec1");
    let originalHomeHTML = homeProductsContainer ? homeProductsContainer.innerHTML : "";

    // جمع منتجات الصفحة الرئيسية
    let homeProducts = [];
    if (homeProductsContainer) {
        let initialCards = homeProductsContainer.querySelectorAll(".par");
        initialCards.forEach((card) => {
            let title = card.querySelector(".tit")?.textContent.trim() || "";
            let desc = card.querySelector(".desc")?.textContent.trim() || "";
            let price = card.querySelector(".price")?.textContent.replace("EGP", "").trim() || "";
            let img = card.querySelector("img")?.src || "";

            if (title) {
                homeProducts.push({ title, description: desc, price, image: img });
            }
        });
    }

    function createProductCard(product) {
        let parent = document.createElement("div");
        parent.className = "colm d-flex justify-content-center";
        let imgUrl = product.image || product.img || "";

        parent.innerHTML = `
            <div class="card par">
                <img src="${imgUrl}" class="img card-img-top" alt="${product.title || "Product"}">
                <div class="card-body text-center d-flex flex-column justify-content-between">
                    <h3 class="tit fw-bold text-dark">${product.title || ""}</h3>
                    <p class="desc">${product.description || ""}</p>
                    <div class="foter mt-auto">
                        <p class="price fw-bold product-price">${product.price || 0} EGP</p>
                        <button class="btn but fw-bold p-0 butbuy" 
                                data-name="${product.title || ""}" 
                                data-price="${product.price || 0}" 
                                data-img="${imgUrl}">Buy</button>
                    </div>
                </div>
            </div>
        `;
        return parent;
    }

    function renderProductsList(container, list, searchTerm = "") {
        if (!container) return;
        container.innerHTML = "";

        if (searchTerm) {
            let info = document.createElement("div");
            info.className = "w-100 text-center mb-3";
            info.innerHTML = `<p class="text-muted">Search results for: <strong>"${searchTerm}"</strong> (${list.length})</p>`;
            container.appendChild(info);
        }

        if (list.length === 0) {
            container.innerHTML += `<h5 class="text-center text-muted my-5 w-100">No results match "${searchTerm}"</h5>`;
            return;
        }

        list.forEach((item) => {
            container.appendChild(createProductCard(item));
        });
    }

    // جلب منتجات الـ API
    fetch("https://6ad4af3348476c0785d93108.mockapi.io/prodect")
        .then((res) => res.json())
        .then((data) => {
            let uniqueMap = new Map();
            data.forEach((item) => {
                let key = (item.title || "").toLowerCase().trim();
                if (key && !uniqueMap.has(key)) {
                    uniqueMap.set(key, item);
                }
            });
            allApiProducts = Array.from(uniqueMap.values());

            if (productsPageContainer) {
                renderProductsList(productsPageContainer, allApiProducts);
            }
        })
        .catch((err) => console.error("Error fetching products:", err));

    // الفلترة بمجرد كتابة أي حرف
    if (searchInput) {
        searchInput.addEventListener("input", function (e) {
            let searchTerm = e.target.value.toLowerCase().trim();

            // لو المستخدم في صفحة 2.html
            if (productsPageContainer) {
                if (searchTerm === "") {
                    renderProductsList(productsPageContainer, allApiProducts);
                } else {
                    let filtered = allApiProducts.filter(
                        (item) =>
                            (item.title || "").toLowerCase().includes(searchTerm) ||
                            (item.description || "").toLowerCase().includes(searchTerm)
                    );
                    renderProductsList(productsPageContainer, filtered, searchTerm);
                }
            }

            // لو المستخدم في صفحة index.html
            if (homeProductsContainer) {
                if (searchTerm === "") {
                    if (bannerSection) bannerSection.style.display = "";
                    homeProductsContainer.innerHTML = originalHomeHTML;
                } else {
                    if (bannerSection) bannerSection.style.display = "none";

                    let allCombined = [...homeProducts, ...allApiProducts];
                    let uniqueMap = new Map();
                    allCombined.forEach((item) => {
                        let key = (item.title || "").toLowerCase().trim();
                        if (key && !uniqueMap.has(key)) {
                            uniqueMap.set(key, item);
                        }
                    });

                    let filtered = Array.from(uniqueMap.values()).filter(
                        (item) =>
                            (item.title || "").toLowerCase().includes(searchTerm) ||
                            (item.description || "").toLowerCase().includes(searchTerm)
                    );
                    renderProductsList(homeProductsContainer, filtered, searchTerm);
                }
            }
        });
    }
});
