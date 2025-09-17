function fadeIn(element, duration) {
    element.style.display = 'block';
    let opacity = 0;

    const step = () => {
        opacity += 0.05;
        if (opacity >= 1) {
            opacity = 1;
            clearInterval(interval);
        }
        element.style.opacity = opacity;
    };

    const interval = setInterval(step, duration / 20);
}

function updateImage() {
    const caption = document.getElementById('caption').value;
    const selectedImageOption = document.getElementById('imageSelect').value;

    let selectedImage = '';
    if (selectedImageOption === 'silverRing' && caption === 'Женское') {
        selectedImage = './pictures/silverRing.jpg';
    } else if (selectedImageOption === 'gold' && caption === 'Женское') {
        selectedImage = './pictures/gold.jpg';
    } else if (selectedImageOption === 'silverBraslet' && caption === 'Женское') {
        selectedImage = './pictures/silverBraslet.jpg';
    } else if (selectedImageOption === 'silverRing' && caption === 'Мужское') {
        selectedImage = './pictures/manSilverRing.jpg';
    } else if (selectedImageOption === 'gold' && caption === 'Мужское') {
        selectedImage = './pictures/manGold.jpg';
    } else if (selectedImageOption === 'silverBraslet' && caption === 'Мужское') {
        selectedImage = './pictures/manSilverBraslet.jpg';
    } else if (selectedImageOption === 'silverRing' && caption === 'Унисекс') {
        selectedImage = './pictures/ynisexSilverRing.jpg';
    } else if (selectedImageOption === 'gold' && caption === 'Унисекс') {
        selectedImage = './pictures/ynisexGold.jpg';
    } else if (selectedImageOption === 'silverBraslet' && caption === 'Унисекс') {
        selectedImage = './pictures/ynisexSilverBraslet.jpg';
    }

    const imgElement = document.getElementById('selectedImage');
    const imgCaption = document.getElementById('imageCaption');
    const imgInfo = document.getElementById('imageInfo');

    imgElement.src = selectedImage;
    imgElement.style.visibility = 'visible';

    imgCaption.textContent = caption;

    imgElement.style.opacity = '0'; 
    imgCaption.style.display = 'none'; 

    if (selectedImage) {
        imgElement.style.display = 'block'; 

        setTimeout(() => {
            fadeIn(imgElement, 500); 
            imgCaption.style.display = 'block'; 
            fadeIn(imgCaption, 500);
        }, 100); 
    }

    imgInfo.textContent = selectedImage ? `Выбрано изображение: ${selectedImage}` : '';
}