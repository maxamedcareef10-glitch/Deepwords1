
import { supabase } from "../supabase.js";

// ==========================================
// DEEPWORDS HOME PAGE
// ==========================================

// HTML ELEMENTS
const latestQuotes = document.getElementById("latestQuotes");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const categoriesContainer = document.getElementById("categories");

// ==========================================
// LOAD LATEST APPROVED QUOTES
// ==========================================

async function loadQuotes() {
    if (!latestQuotes) return;

    latestQuotes.innerHTML = `
        <p class="loading-message">Loading quotes...</p>
    `;

    const { data, error } = await supabase
        .from("quotes")
        .select(`
            id,
            quote,
            author,
            category_id,
            categories(name)
        `)
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(9);

    if (error) {
        console.error("Error loading quotes:", error);
        latestQuotes.innerHTML = `
            <p class="error-message">Unable to load quotes. Please try again.</p>
        `;
        return;
    }

    displayQuotes(data || []);
}

// ==========================================
// DISPLAY QUOTES
// ==========================================

function displayQuotes(quotes) {
    if (!latestQuotes) return;

    if (!quotes.length) {
        latestQuotes.innerHTML = `
            <p class="empty-message">No quotes found.</p>
        `;
        return;
    }

    latestQuotes.innerHTML = "";

    quotes.forEach((item) => {
        const categoryName = item.categories?.name || "Wisdom";
        const authorName = item.author || "Unknown Author";

        const card = document.createElement("div");
        card.className = "quote-card";

        // CATEGORY
        const category = document.createElement("span");
        category.className = "quote-category";
        category.textContent = categoryName;

        // QUOTE
        const quoteText = document.createElement("h3");
        quoteText.className = "quote-text";
        quoteText.textContent = `“${item.quote}”`;

        // AUTHOR
        const author = document.createElement("p");
        author.className = "quote-author";
        author.textContent = `— ${authorName}`;

        // ACTIONS
        const actions = document.createElement("div");
        actions.className = "quote-actions";

        // COPY BUTTON
        const copyBtn = document.createElement("button");
        copyBtn.className = "copy-btn";
        copyBtn.type = "button";
        copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';

        copyBtn.addEventListener("click", async () => {
            const textToCopy = `“${item.quote}” — ${authorName}`;

            try {
                await navigator.clipboard.writeText(textToCopy);
                copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';

                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy';
                }, 2000);
            } catch (error) {
                console.error("Copy failed:", error);
                alert("Copy failed. Please try again.");
            }
        });

        // SHARE BUTTON
        const shareBtn = document.createElement("button");
        shareBtn.className = "share-btn";
        shareBtn.type = "button";
        shareBtn.innerHTML = '<i class="fa-solid fa-share-nodes"></i> Share';

        shareBtn.addEventListener("click", async () => {
            const shareText = `“${item.quote}” — ${authorName}`;
            const shareUrl = new URL(
                `quote.html?id=${encodeURIComponent(item.id)}`,
                window.location.href
            ).href;

            if (navigator.share) {
                try {
                    await navigator.share({
                        title: "DeepWords",
                        text: shareText,
                        url: shareUrl
                    });
                } catch (error) {
                    if (error.name !== "AbortError") {
                        console.error("Share failed:", error);
                    }
                }
            } else {
                const whatsappUrl =
                    `https://wa.me/?text=${encodeURIComponent(
                        shareText + "\n" + shareUrl
                    )}`;

                window.open(whatsappUrl, "_blank", "noopener,noreferrer");
            }
        });

        // READ MEANING LINK
        const readLink = document.createElement("a");
        readLink.className = "read-meaning-btn";
        readLink.href = `quote.html?id=${encodeURIComponent(item.id)}`;
        readLink.textContent = "Read Meaning";

        // BUILD CARD
        actions.append(copyBtn, shareBtn);

        card.append(
            category,
            quoteText,
            author,
            actions,
            readLink
        );

        latestQuotes.appendChild(card);
    });
}

// ==========================================
// LOAD CATEGORIES
// ==========================================

async function loadCategories() {
    if (!categoriesContainer) return;

    const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .order("name", { ascending: true });

    if (error) {
        console.error("Error loading categories:", error);
        return;
    }

    categoriesContainer.innerHTML = "";

    (data || []).forEach((item) => {
        const button = document.createElement("button");

        button.className = "category-btn";
        button.textContent = item.name;
        button.type = "button";

        button.addEventListener("click", () => {
            searchByCategory(item.id);
        });

        categoriesContainer.appendChild(button);
    });
}

// ==========================================
// SEARCH QUOTES
// ==========================================

async function searchQuotes() {
    if (!searchInput || !latestQuotes) return;

    const keyword = searchInput.value.trim();

    if (!keyword) {
        loadQuotes();
        return;
    }

    latestQuotes.innerHTML = `
        <p class="loading-message">Searching...</p>
    `;

    const { data, error } = await supabase
        .from("quotes")
        .select(`
            id,
            quote,
            author,
            category_id,
            categories(name)
        `)
        .eq("status", "approved")
        .ilike("quote", `%${keyword}%`)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Search error:", error);
        latestQuotes.innerHTML = `
            <p class="error-message">Search failed. Please try again.</p>
        `;
        return;
    }

    displayQuotes(data || []);
}

// ==========================================
// SEARCH BY CATEGORY
// ==========================================

async function searchByCategory(categoryId) {
    if (!latestQuotes) return;

    latestQuotes.innerHTML = `
        <p class="loading-message">Loading category...</p>
    `;

    const { data, error } = await supabase
        .from("quotes")
        .select(`
            id,
            quote,
            author,
            category_id,
            categories(name)
        `)
        .eq("status", "approved")
        .eq("category_id", categoryId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Category search error:", error);
        latestQuotes.innerHTML = `
            <p class="error-message">Unable to load this category.</p>
        `;
        return;
    }

    displayQuotes(data || []);
}

// ==========================================
// EVENT LISTENERS
// ==========================================

if (searchBtn) {
    searchBtn.addEventListener("click", searchQuotes);
}

if (searchInput) {
    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            searchQuotes();
        }
    });
}

// ==========================================
// START HOME PAGE
// ==========================================

loadQuotes();
loadCategories();
