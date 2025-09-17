window.onbeforeunload = function() {
    return "Блокируем все перезагрузки";
};

window.addEventListener('error', function(e) {
  console.error('Global error:', e.error);
  e.preventDefault(); 
});

function showNotification(message, isError = false) {
    const notification = document.createElement('div');
    notification.className = `notification ${isError ? 'error' : 'success'}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.style.opacity = 1, 10);

    setTimeout(() => {
        notification.style.opacity = 0;
        setTimeout(() => notification.remove(), 500);
    }, 5000);
}

document.getElementById('message').addEventListener('input', function() {
    const text = this.value.toLowerCase();
    const recBlock = document.getElementById('recommendations');
    
    if (text.includes('кольцо') || text.includes('браслет') || 
        text.includes('серьги') || text.includes('золото')|| text.includes('серебро')) {
        recBlock.style.display = 'block';
    } else {
        recBlock.style.display = 'none';
    }
});

document.getElementById('feedbackForm').addEventListener('submit', function(e) {
    e.preventDefault();
    return false;
});

document.getElementById('submitBtn').addEventListener('click', async function(e) {
  e.preventDefault();
  e.stopPropagation();
  
  const form = document.getElementById('feedbackForm');
  const submitBtn = this;
  
  try {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';
    
    const catalog = localStorage.getItem('catalog');
    let parsedCatalog = [];
    
    try {
      parsedCatalog = catalog ? JSON.parse(catalog) : [];
    } catch (e) {
      console.error('Ошибка парсинга каталога:', e);
      parsedCatalog = [];
    }
    
    const requestData = {
      name: form.querySelector('#name').value,
      email: form.querySelector('#email').value,
      interest: form.querySelector('#interest').value,
      message: form.querySelector('#message').value,
      clientCatalog: parsedCatalog 
    };
    
    const response = await fetch('http://localhost:3000/submit-form', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify(requestData)
    });
    
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const result = await response.json();
    
    if (result.success) {
      showNotification(result.message);
      form.reset();
      
      if (result.recommendations?.length > 0) {
        displayRecommendations(result.recommendations);
      }
    } else {
      throw new Error(result.error || 'Ошибка сервера');
    }
  } catch (error) {
    console.error('Ошибка:', error);
    showNotification(error.message || 'Ошибка отправки формы', true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Отправить';
  }
});

function displayRecommendations(items) {
  const recBlock = document.getElementById('recommendations');
  if (!items || items.length === 0) return;

  recBlock.innerHTML = `
    <h3>Мы подобрали для вас:</h3>
    <div class="jewelry-list">
      ${items.map(item => `
        <div class="jewelry-item">
          ${item.image ? `<img src="${item.image}" alt="${item.name || 'Украшение'}" class="jewelry-image">` : ''}
          <div class="jewelry-details">
            <h4>${item.name || 'Без названия'}</h4>
            ${item.material ? `<p><strong>Материал:</strong> ${item.material}</p>` : ''}
            ${item.price ? `<p><strong>Цена:</strong> ${item.price} ₽</p>` : ''}
            ${item.size ? `<p><strong>Размер:</strong> ${item.size}</p>` : ''}
            ${item.style ? `<p><strong>Стиль:</strong> ${item.style}</p>` : ''}
            ${item.weight ? `<p><strong>Вес:</strong> ${item.weight} г</p>` : ''}
            ${item.color ? `<p><strong>Цвет:</strong> ${item.color}</p>` : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;
  recBlock.style.display = 'block';
}
