
import { supabase } from "./supabase-config.js";

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");

// SIGN UP
if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const button = signupForm.querySelector("button");

        button.disabled = true;
        authMessage.textContent = "Creating your account...";

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName
                    }
                }
            });

            if (error) throw error;

            if (data.session) {
                window.location.href = "index.html";
            } else {
                authMessage.textContent =
                    "Account created! Please check your email to verify your account.";
            }

        } catch (error) {
            authMessage.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    });
}

// LOGIN

// LOGIN
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const button = loginForm.querySelector("button");

        button.disabled = true;
        authMessage.textContent = "Logging in...";

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            window.location.href = "index.html";

        } catch (error) {
            authMessage.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    });
}
