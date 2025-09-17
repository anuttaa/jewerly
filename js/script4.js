const form = document.getElementById('jewelry-survey');
const budgetInput = document.getElementById('budget');
const budgetValue = document.getElementById('budget-value');
const modal = document.getElementById('result-modal');
const resultList = document.getElementById('result-list');
const cartCount = document.getElementById('cart-count');

budgetInput.addEventListener('input', () => {
    budgetValue.textContent = `${budgetInput.value} ₽`;
});

function validateCheckboxes() {
    const checkboxes = document.querySelectorAll('input[name="stones"]');
    return Array.from(checkboxes).some(checkbox => checkbox.checked);
}

function handleSubmit(event) {
    event.preventDefault();

    if (!validateCheckboxes()) {
        alert('Пожалуйста, выберите хотя бы один вариант в разделе "Предпочитаемые камни".');
        return;
    }

    const formData = new FormData(form);
    const data = {
        jewelryType: formData.get('jewelry-type'),
        material: formData.get('material'),
        stones: formData.getAll('stones'),
        style: formData.get('style'),
        ringSize: formData.get('ring-size') || 'Не указано',
        budget: formData.get('budget'),
        engraving: formData.get('engraving') || 'Не указано'
    };

    resultList.innerHTML = `
        <li>Тип изделия: ${data.jewelryType}</li>
        <li>Материал: ${data.material}</li>
        <li>Камни: ${data.stones.length > 0 ? data.stones.join(', ') : 'Не выбрано'}</li>
        <li>Стиль: ${data.style}</li>
        <li>Размер кольца: ${data.ringSize}</li>
        <li>Бюджет: ${data.budget} ₽</li>
        <li>Гравировка: ${data.engraving}</li>
    `;

    modal.style.display = "flex"; 
    setTimeout(() => {
        modal.classList.add("show"); 
    }, 10);
}

function closeModal() {
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = 'none';
        form.reset();
        budgetValue.textContent = '50 000 ₽';
    }, 300);
}

function goBack() {
    modal.style.display = 'none';
}