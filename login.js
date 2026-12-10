
import { supabase } from "./supabase.js";

// ======================================
// DEEPWORDS LOGIN SYSTEM
// ======================================

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage("Please enter your email and password.", "error");
        return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = "Signing in...";
    loginMessage.textContent = "";

    try {
        // 1. Login using Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) throw error;

        const user = data.user;

        // 2. Get the user's role
        const { data: roleData, error: roleError } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id)
            .maybeSingle();

        if (roleError) {
            throw new Error("Could not verify your account role: " + roleError.message);
        }

        // 3. Redirect based on role
        if (roleData?.role === "admin") {

            showMessage("Welcome back, Admin!", "success");

            window.location.replace("admin.html");

        } else if (roleData?.role === "user") {

            showMessage("Login successful! Welcome to DeepWords.", "success");

            window.location.replace("index.html");

        } else {

            await supabase.auth.signOut();

            throw new Error(
                "Your account role was not found. Please contact the administrator."
            );
        }

    } catch (error) {

        showMessage(error.message, "error");

        loginBtn.disabled = false;
        loginBtn.textContent = "Sign In";
    }
});

// ======================================
// MESSAGE FUNCTION
// ======================================

function showMessage(message, type) {

    loginMessage.textContent = message;

    if (type === "success") {
        loginMessage.style.color = "#22c55e";
    } else {
        loginMessage.style.color = "#ef4444";
    }
}
