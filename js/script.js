const menuContainer = document.querySelector('.menu-container');
const dropdownMenu = document.querySelector('.dropdown-menu');

let isPositionCalculated = false;
let calculatedLeft = '0';
let calculatedRight = 'auto';
let calculatedTop = '50px';
let calculatedBottom = 'auto';
let calculatedTransform = 'translateY(-10px)';
let calculatedWidth = 'auto';

function adjustDropdownPositionAndWidth() {
    if (isPositionCalculated) {
        dropdownMenu.style.left = calculatedLeft;
        dropdownMenu.style.right = calculatedRight;
        dropdownMenu.style.top = calculatedTop;
        dropdownMenu.style.bottom = calculatedBottom;
        dropdownMenu.style.transform = calculatedTransform;
        dropdownMenu.style.width = calculatedWidth;
        dropdownMenu.style.display = 'flex';
        return;
    }

    dropdownMenu.style.display = 'flex'; 

    const rect = dropdownMenu.getBoundingClientRect();
    const windowWidth = window.innerWidth;

    dropdownMenu.style.width = 'auto';

    if (rect.right > windowWidth) {
        calculatedLeft = 'auto';
        calculatedRight = '0';
    } else if (rect.left < 0) {
        calculatedLeft = '0';
        calculatedRight = 'auto';
    } else {
        calculatedLeft = '0';
        calculatedRight = 'auto';
    }

    const updatedRect = dropdownMenu.getBoundingClientRect();
    if (updatedRect.right > windowWidth) {
        const maxWidth = windowWidth - updatedRect.left - 20; 
        calculatedWidth = `${maxWidth}px`;
    } else if (updatedRect.left < 0) {
        const maxWidth = windowWidth - 20; 
        calculatedWidth = `${maxWidth}px`;
        calculatedLeft = '0';
    } else {
        calculatedWidth = 'auto';
    }

    dropdownMenu.style.left = calculatedLeft;
    dropdownMenu.style.right = calculatedRight;
    dropdownMenu.style.top = calculatedTop;
    dropdownMenu.style.bottom = calculatedBottom;
    dropdownMenu.style.transform = calculatedTransform;
    dropdownMenu.style.width = calculatedWidth;

    isPositionCalculated = true;
}

menuContainer.addEventListener('mouseover', () => {
    adjustDropdownPositionAndWidth();
});

menuContainer.addEventListener('mouseout', () => {
    dropdownMenu.style.display = 'none';
});


window.addEventListener('resize', () => {
    isPositionCalculated = false;
    if (dropdownMenu.style.display === 'flex') {
        adjustDropdownPositionAndWidth();
    }
});

document.querySelectorAll(".marker img").forEach(marker => {
    marker.addEventListener("mouseover", () => {
        marker.src = "./pictures/fillMarker.png";
    });

    marker.addEventListener("mouseout", () => {
        marker.src = "./pictures/marker.png";
    });
});

const jewelryItems = [
    {
        id: 1,
        name: "Кольцо Trinity",
        image: "./pictures/silverRing.jpg",
        description: "Элегантное серебряное кольцо с тремя переплетенными ободками",
        price: "100 BYN"
    },
    {
        id: 2,
        name: "Золотая цепочка",
        image: "./pictures/manGold.jpg",
        description: "Солидная золотая цепь с массивным плетением",
        price: "180 BYN"
    },
    {
        id: 3,
        name: "Браслет мужской",
        image: "./pictures/manSilverBraslet.jpg",
        description: "Серебряный браслет с эффектом ручной ковки",
        price: "90 BYN"
    },
    {
        id: 4,
        name: "Браслет женский",
        image: "./pictures/silverBraslet.jpg",
        description: "Изысканный ажурный браслет с филигранными деталями",
        price: "100 BYN"
    },
    {
        id: 5,
        name: "Цепочка унисекс",
        image: "./pictures/ynisexGold.jpg",
        description: "Золотое плетение - универсальный аксессуар",
        price: "140 BYN"
    }
];

document.addEventListener('DOMContentLoaded', function() {
    const sliderTrack = document.getElementById('sliderTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    const firstItem = jewelryItems[0];
    const lastItem = jewelryItems[jewelryItems.length - 1];
    const items = [lastItem, ...jewelryItems, firstItem];
    
    let currentIndex = 1;
    const slideInterval = 3000;
    let slideTimer;

    items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'jewelry-card';
        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="jewelry-img">
            <div class="jewelry-info">
                <h3 class="jewelry-name">${item.name}</h3>
                <p class="jewelry-desc">${item.description}</p>
                <p class="jewelry-price">${item.price}</p>
            </div>
        `;
        sliderTrack.appendChild(card);
    });

    sliderTrack.style.transform = `translateX(-${currentIndex * 280}px)`;

    function slideTo(index) {
        sliderTrack.style.transition = 'transform 0.5s ease-in-out';
        sliderTrack.style.transform = `translateX(-${index * 280}px)`;
        currentIndex = index;
    }

    function startAutoSlide() {
        slideTimer = setInterval(() => {
            slideTo(currentIndex + 1);
        }, slideInterval);
    }

    sliderTrack.addEventListener('transitionend', () => {
        if (currentIndex === items.length - 1) {
            sliderTrack.style.transition = 'none';
            currentIndex = 1;
            sliderTrack.style.transform = `translateX(-${currentIndex * 280}px)`;
        }
        else if (currentIndex === 0) {
            sliderTrack.style.transition = 'none';
            currentIndex = items.length - 2;
            sliderTrack.style.transform = `translateX(-${currentIndex * 280}px)`;
        }
    });
    
    nextBtn.addEventListener('click', () => {
        clearInterval(slideTimer);
        slideTo(currentIndex + 1);
        startAutoSlide();
    });
    
    prevBtn.addEventListener('click', () => {
        clearInterval(slideTimer);
        slideTo(currentIndex - 1);
        startAutoSlide();
    });

    sliderTrack.addEventListener('mouseenter', () => {
        clearInterval(slideTimer);
    });

    sliderTrack.addEventListener('mouseleave', () => {
        startAutoSlide();
    });
    
    startAutoSlide();
});