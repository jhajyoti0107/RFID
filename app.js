// ...existing code...
document.addEventListener("DOMContentLoaded", function () {

    // Configure backend base URL here (change port/origin if needed)
    const API_BASE = "http://localhost:5000";

    console.log("Frontend initialized ✔");

    // ==========================
    // Login Modal Controls
    // ==========================
    const loginLink = document.getElementById("login-link");
    const loginModal = document.getElementById("login-modal");
    const loginBackdrop = document.getElementById("login-backdrop");
    const loginForm = document.getElementById("login-form");
    const loginClose = document.getElementById("login-modal-close");

    function showModal() {
        if (!loginModal) return;
        loginModal.classList.remove("hidden");
    }
    function closeModal() {
        if (!loginModal) return;
        loginModal.classList.add("hidden");
    }

    if (loginLink) loginLink.addEventListener("click", e => { e.preventDefault(); showModal(); });
    if (loginClose) loginClose.addEventListener("click", closeModal);
    if (loginBackdrop) loginBackdrop.addEventListener("click", closeModal);

    // ==========================
    // Notification system
    // ==========================
    function notify(msg, type = "info") {
        const box = document.createElement("div");
        box.className = "notification notification--" + type;
        box.textContent = msg;
        document.body.appendChild(box);
        setTimeout(() => { box.style.opacity = "0"; setTimeout(() => box.remove(), 600); }, 2500);
    }

    // ==========================
    // LOGIN FORM (FIXED)
    // ==========================
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const email = document.getElementById("login-email").value.trim();
            const password = document.getElementById("login-password").value.trim();

            if (!email || !password) {
                notify("Please enter email & password.", "error");
                return;
            }

            try {
                const res = await fetch(`${API_BASE}/api/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password })
                });

                const data = await res.json();
                console.log("LOGIN RESPONSE:", data);

                if (res.status === 200 && data.token) {
                    notify("Login successful!", "success");

                    localStorage.setItem("token", data.token);
                    localStorage.setItem("user", data.name);

                    closeModal();

                    setTimeout(() => {
                        window.location.href = "dashboard.html";
                    }, 700);
                } else {
                    notify(data.message || "Login failed!", "error");
                }
            } catch (err) {
                notify("Backend not reachable!", "error");
                console.error(err);
            }
        });
    }
});
// ...existing code...