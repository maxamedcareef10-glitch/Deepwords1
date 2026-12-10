
import { supabase } from "../supabase.js";

// ==========================================
// ELEMENTS
// ==========================================

const loading = document.getElementById("loading");

const quoteContent =
    document.getElementById("quoteContent");

const errorMessage =
    document.getElementById("errorMessage");

const languageSelect =
    document.getElementById("languageSelect");


// ==========================================
// GET QUOTE ID
// ==========================================

const params = new URLSearchParams(
    window.location.search
);

const quoteId = params.get("id");

let currentQuote = null;


// ==========================================
// LANGUAGE LABELS
// ==========================================

const languages = {

    en: {
        quote: "Quote Translation",
        normal: "Normal Meaning",
        deep: "Deep Meaning",
        unavailable: "Translation not available."
    },

    so: {
        quote: "Tarjumaadda Xikmadda",
        normal: "Macnaha Guud",
        deep: "Macnaha Qotada Dheer",
        unavailable: "Tarjumaaddan weli lama hayo."
    },

    ar: {
        quote: "ترجمة الحكمة",
        normal: "المعنى العام",
        deep: "المعنى العميق",
        unavailable: "الترجمة غير متوفرة حالياً."
    },

    fr: {
        quote: "Traduction de la citation",
        normal: "Signification générale",
        deep: "Signification profonde",
        unavailable: "Traduction non disponible."
    },

    es: {
        quote: "Traducción de la frase",
        normal: "Significado general",
        deep: "Significado profundo",
        unavailable: "Traducción no disponible."
    }

};


// ==========================================
// LOAD QUOTE FROM SUPABASE
// ==========================================

async function loadQuote() {

    if (!quoteId) {

        showError();
        return;

    }

    const { data, error } = await supabase

        .from("quotes")

        .select(`
            id,
            quote,
            author,
            normal_meaning,
            deep_meaning,

            translation_somali,
            translation_arabic,
            translation_french,
            translation_spanish,

            normal_meaning_so,
            deep_meaning_so,

            normal_meaning_ar,
            deep_meaning_ar,

            normal_meaning_fr,
            deep_meaning_fr,

            normal_meaning_es,
            deep_meaning_es,

            categories (
                name
            )
        `)

        .eq("id", quoteId)

        .eq("status", "approved")

        .maybeSingle();


    if (error) {

        console.error("SUPABASE ERROR:", error);

        showError();
        return;

    }

    if (!data) {

        showError();
        return;

    }

    currentQuote = data;

    displayQuote();

}


// ==========================================
// DISPLAY ORIGINAL QUOTE
// ==========================================

function displayQuote() {

    document.getElementById("quoteText").textContent =
        `“${currentQuote.quote}”`;

    document.getElementById("quoteAuthor").textContent =
        `— ${currentQuote.author || "Unknown"}`;

    document.getElementById("quoteCategory").textContent =
        currentQuote.categories?.name || "Wisdom";


    loading.style.display = "none";

    quoteContent.style.display = "block";


    // Initial language

    changeLanguage();

    document.title =
        "DeepWords | " + currentQuote.quote;

}


// ==========================================
// CHANGE LANGUAGE
// ==========================================

function changeLanguage() {

    if (!currentQuote) return;

    const lang = languageSelect.value;

    const labels = languages[lang];


    // COLUMN NAMES

    const quoteColumns = {

        en: "quote",
        so: "translation_somali",
        ar: "translation_arabic",
        fr: "translation_french",
        es: "translation_spanish"

    };


    const normalColumns = {

        en: "normal_meaning",
        so: "normal_meaning_so",
        ar: "normal_meaning_ar",
        fr: "normal_meaning_fr",
        es: "normal_meaning_es"

    };


    const deepColumns = {

        en: "deep_meaning",
        so: "deep_meaning_so",
        ar: "deep_meaning_ar",
        fr: "deep_meaning_fr",
        es: "deep_meaning_es"

    };


    // TITLES

    document.getElementById(
        "quoteTranslationTitle"
    ).textContent = labels.quote;


    document.getElementById(
        "normalTitle"
    ).textContent = labels.normal;


    document.getElementById(
        "deepTitle"
    ).textContent = labels.deep;


    // TRANSLATIONS

    document.getElementById(
        "quoteTranslation"
    ).textContent =
        currentQuote[quoteColumns[lang]] ||
        labels.unavailable;


    document.getElementById(
        "normalMeaning"
    ).textContent =
        currentQuote[normalColumns[lang]] ||
        labels.unavailable;


    document.getElementById(
        "deepMeaning"
    ).textContent =
        currentQuote[deepColumns[lang]] ||
        labels.unavailable;


    // RIGHT TO LEFT FOR ARABIC

    const direction = lang === "ar" ? "rtl" : "ltr";

    document.getElementById(
        "quoteTranslation"
    ).dir = direction;

    document.getElementById(
        "normalMeaning"
    ).dir = direction;

    document.getElementById(
        "deepMeaning"
    ).dir = direction;


    document.documentElement.lang = lang;

}


// ==========================================
// LANGUAGE EVENT
// ==========================================

languageSelect.addEventListener(
    "change",
    changeLanguage
);


// ==========================================
// ERROR
// ==========================================

function showError() {

    loading.style.display = "none";

    quoteContent.style.display = "none";

    errorMessage.style.display = "block";

}


// ==========================================
// START
// ==========================================

loadQuote();
