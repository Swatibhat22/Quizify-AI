
import { supabase } from "./supabase-config.js";

const accountArea = document.getElementById("accountArea");

async function updateNavbar() {
    const { data: { session } } = await supabase.auth.getSession();

    accountArea.innerHTML = "";

    if (session) {
        const userName =
            session.user.user_metadata?.full_name ||
            session.user.email.split("@")[0];

        const name = document.createElement("span");
        name.className = "account-name";
        name.textContent = "Hi, " + userName;

        const logout = document.createElement("button");
        logout.className = "nav-logout";
        logout.textContent = "Logout";

        logout.addEventListener("click", async () => {
            const { error } = await supabase.auth.signOut();

            if (error) {
                alert(error.message);
                return;
            }

            window.location.reload();
        });

        accountArea.append(name, logout);

    } else {
        const login = document.createElement("a");
        login.href = "login.html";
        login.className = "nav-login";
        login.textContent = "Login";

        const signup = document.createElement("a");
        signup.href = "signup.html";
        signup.className = "btn btn-primary";
        signup.textContent = "Get Started";

        accountArea.append(login, signup);
    }
    const heroAccountButton = document.getElementById("heroAccountButton");

    if (heroAccountButton) {
        if (session) {
            heroAccountButton.innerHTML = `
                <a href="dashboard.html" class="btn btn-primary">
                    Generate Quiz →
                </a>
            `;
        } else {
            heroAccountButton.innerHTML = `
                <a href="signup.html" class="btn btn-primary">
                    Get Started Free →
                </a>
            `;
        }
    }
}

updateNavbar();

supabase.auth.onAuthStateChange(() => {
    updateNavbar();
});

