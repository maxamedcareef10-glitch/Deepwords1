
import { supabase } from "./supabase.js";

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const loginBtn = document.getElementById("loginBtn");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    loginBtn.disabled = true;
    loginBtn.textContent = "Signing in...";
    loginMessage.textContent = "";

    try {

        // SIGN IN
        const { data, error } =
            await supabase.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
            throw error;
        }

        const user = data.user;

        // CHECK ROLE
        const { data: roleData, error: roleError } =
            await supabase
                .from("user_roles")
                .select("role")
                .eq("user_id", user.id)
                .maybeSingle();

        if (roleError) {
            throw roleError;
        }

        // ADMIN
        if (roleData?.role === "admin") {

            loginMessage.textContent =
                "Welcome back, Administrator!";

            loginMessage.style.color = "#d4ad68";

            window.location.href = "admin.html";

        }

        // NORMAL USER
        else if (roleData?.role === "user") {

            loginMessage.textContent =
                "Login successful! Welcome to DeepWords.";

            loginMessage.style.color = "#22c55e";

            window.location.href = "index.html";

        }

        else {

            await supabase.auth.signOut();

            throw new Error(
                "Your account role was not found. Please contact the administrator."
            );

        }

    } catch (error) {

        loginMessage.textContent = error.message;
        loginMessage.style.color = "#ef4444";

        loginBtn.disabled = false;
        loginBtn.innerHTML = "Sign In";

    }

});
