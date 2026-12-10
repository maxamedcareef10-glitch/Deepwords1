
import { supabase } from "./supabase.js";

// ======================================
// DEEPWORDS SUBMIT QUOTE SYSTEM
// ======================================

const form = document.getElementById("submitQuoteForm");

const authorInput = document.getElementById("author");
const quoteInput = document.getElementById("quote");
const sourceInput = document.getElementById("source");

const submitButton = document.getElementById("submitButton");
const submitMessage = document.getElementById("submitMessage");

// ======================================
// MESSAGE FUNCTION
// ======================================

function showMessage(message, type) {

    submitMessage.textContent = message;

    submitMessage.style.color =
        type === "success" ? "#22c55e" : "#ef4444";
}

// ======================================
// CHECK LOGIN
// ======================================

async function checkLogin() {

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {

        showMessage(
            "Please login before submitting a quote.",
            "error"
        );

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

        return null;
    }

    return data.user;
}

// ======================================
// SUBMIT QUOTE
// ======================================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {

        // Check authenticated user
        const user = await checkLogin();

        if (!user) {
            throw new Error("Please login to continue.");
        }

        // Get form values
        const author =
            authorInput.value.trim() || "Anonymous";

        const quote = quoteInput.value.trim();

        const source = sourceInput.value.trim();

        if (!quote) {
            throw new Error("Please write your quote.");
        }

        // Save quote to Supabase
        const { error } = await supabase
            .from("quotes")
            .insert({
                quote: quote,
                author: author,
                category: "Wisdom",
                status: "pending",
                submitted_by: user.id
            });

        if (error) throw error;

        // Success
        showMessage(
            "Your quote has been submitted successfully! It is waiting for Admin approval.",
            "success"
        );

        // Clear form
        form.reset();

    } catch (error) {

        showMessage(error.message, "error");

    } finally {

        submitButton.disabled = false;

        submitButton.innerHTML =
            '<i class="fa-solid fa-paper-plane"></i> Submit Quote';
    }

});
