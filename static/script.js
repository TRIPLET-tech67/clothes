
let wardrobe = [];
let currentOutfit = {};
let outfitHistory = [];
let historyIndex = -1;

const categories = ["top", "bottom", "shoes"];

const images = {
    top: document.getElementById("topImage"),
    bottom: document.getElementById("bottomImage"),
    shoes: document.getElementById("shoesImage")
};

// LOAD WARDROBE
async function loadWardrobe() {
    try {
        const response = await fetch("/api/clothes");
        wardrobe = await response.json();
        displayWardrobe();
    } catch (error) {
        console.error("Could not load wardrobe:", error);
    }
}

// DISPLAY CLOTHES
function displayWardrobe() {
    const grid = document.getElementById("wardrobeGrid");
    grid.innerHTML = "";

    wardrobe.forEach(item => {
        const card = document.createElement("div");
        card.className = "wardrobe-item";

        const img = document.createElement("img");
        img.src = item.image;

        const label = document.createElement("p");
        label.textContent = item.category;

        card.append(img, label);
        grid.appendChild(card);
    });
}

// UPLOAD PHOTOS
document.getElementById("uploadForm").addEventListener("submit", async event => {
    event.preventDefault();

    const normalPhoto = document.getElementById("photo").files[0];
    const cameraPhoto = document.getElementById("cameraPhoto").files[0];
    const photo = normalPhoto || cameraPhoto;
    const category = document.getElementById("category").value;

    if (!photo) {
        alert("Please choose a photo first!");
        return;
    }

    const data = new FormData();
    data.append("photo", photo);
    data.append("category", category);

    try {
        const response = await fetch("/api/clothes", {
            method: "POST",
            body: data
        });

        if (!response.ok) throw new Error("Upload failed");

        document.getElementById("photo").value = "";
        document.getElementById("cameraPhoto").value = "";

        await loadWardrobe();

        document.getElementById("message").textContent = "Clothing added!";
    } catch (error) {
        alert("Upload failed. Check the terminal.");
        console.error(error);
    }
});

// GENERATE OUTFIT
function generateOutfit() {
    const outfit = {};

    for (const category of categories) {
        const options = wardrobe.filter(item => item.category === category);

        if (options.length === 0) {
            document.getElementById("message").textContent =
                "Add a top, bottoms and shoes first.";
            return;
        }

        outfit[category] = options[Math.floor(Math.random() * options.length)];
    }

    currentOutfit = outfit;
    outfitHistory = outfitHistory.slice(0, historyIndex + 1);
    outfitHistory.push(outfit);
    historyIndex++;

    displayOutfit();
}

function displayOutfit() {
    categories.forEach(category => {
        images[category].src = currentOutfit[category].image;
    });

    document.getElementById("message").textContent = "Your outfit is ready!";
}

function nextOutfit() {
    if (historyIndex < outfitHistory.length - 1) {
        historyIndex++;
        currentOutfit = outfitHistory[historyIndex];
        displayOutfit();
    } else {
        generateOutfit();
    }
}

function previousOutfit() {
    if (historyIndex > 0) {
        historyIndex--;
        currentOutfit = outfitHistory[historyIndex];
        displayOutfit();
    }
}

function replaceItem(category) {
    const options = wardrobe.filter(item => item.category === category);
    if (options.length === 0) return;

    const different = options.filter(item => item.id !== currentOutfit[category]?.id);
    const available = different.length ? different : options;

    currentOutfit[category] =
        available[Math.floor(Math.random() * available.length)];

    displayOutfit();
}

// BUTTONS
document.getElementById("generateButton").addEventListener("click", generateOutfit);
document.getElementById("nextButton").addEventListener("click", nextOutfit);
document.getElementById("previousButton").addEventListener("click", previousOutfit);

// TAB SWITCHING
document.getElementById("outfitTab").addEventListener("click", () => {
    document.getElementById("outfitPage").hidden = false;
    document.getElementById("wardrobePage").hidden = true;

    document.getElementById("outfitTab").classList.add("active");
    document.getElementById("wardrobeTab").classList.remove("active");
});

document.getElementById("wardrobeTab").addEventListener("click", () => {
    document.getElementById("outfitPage").hidden = true;
    document.getElementById("wardrobePage").hidden = false;

    document.getElementById("wardrobeTab").classList.add("active");
    document.getElementById("outfitTab").classList.remove("active");
});

// SWIPE
let touchStartX = 0;

document.getElementById("outfitCard").addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].screenX;
});

document.getElementById("outfitCard").addEventListener("touchend", event => {
    const difference = event.changedTouches[0].screenX - touchStartX;

    if (Math.abs(difference) > 60) {
        if (difference < 0) nextOutfit();
        else previousOutfit();
    }
});

// START
loadWardrobe();
