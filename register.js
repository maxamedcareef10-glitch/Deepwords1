
import { supabase } from "./supabase.js";

// ==========================================
// DEEPWORDS REGISTER SYSTEM
// ==========================================

const registerForm = document.getElementById("registerForm");

const registerBtn = document.getElementById("registerBtn");

const registerMessage = document.getElementById("registerMessage");

registerForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();

    const email = document.getElementById("email").value.trim();

    const password = document.getElementById("password").value;

    const confirmPassword = document.getElementById("confirmPassword").value;

    registerMessage.textContent = "";

    // CHECK PASSWORD
    if (password !== confirmPassword) {

        registerMessage.textContent = "Passwords do not match.";

        registerMessage.style.color = "#ff7777";

        return;
    }

    // CHECK PASSWORD LENGTH
    if (password.length < 8) {

        registerMessage.textContent =
            "Password must be at least 8 characters.";

        registerMessage.style.color = "#ff7777";

        return;
    }

    // DISABLE BUTTON
    registerBtn.disabled = true;

    registerBtn.textContent = "Creating Account...";

    try {

        // CREATE USER WITH SUPABASE
        const { data, error } = await supabase.auth.signUp({

            email: email,

            password: password,

            options: {

                data: {
                    full_name: fullName
                }

            }

        });

        if (error) throw error;

        // SUCCESS MESSAGE
        registerMessage.textContent =
            "Account created successfully! Redirecting to login...";

        registerMessage.style.color = "#4caf85";

        // CLEAR FORM
        registerForm.reset();

        // REDIRECT TO LOGIN PAGE
        setTimeout(() => {

            window.location.href = "login.html";

        }, 1500);

    } catch (error) {

        registerMessage.textContent = error.message;

        registerMessage.style.color = "#ff7777";

        registerBtn.disabled = false;

        registerBtn.textContent = "Create Account";

    }

});
