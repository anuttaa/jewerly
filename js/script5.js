class JewelryItem {
  constructor(id, name, material, size, style, color = null, weight = null, price = null, image = null) {
    this.id = id;
    this.name = name;
    this.material = material;
    this.size = size;
    this.style = style;
    this.color = color;
    this.weight = weight;
    this.price = price;
    this.image = image;
  }

  updateProperty(property, value) {
    if (Object.prototype.hasOwnProperty.call(this, property)) {
      this[property] = value;
    }
  }

  removeProperty(property) {
    if (Object.prototype.hasOwnProperty.call(this, property)) {
      this[property] = null;
    }
  }
}

class JewelryStore {
  constructor() {
    this.catalog = new Map();
    this.favorites = new Map();
    this.cart = new Map(); 
    this.loadFromLocalStorage();
  }

  loadFromLocalStorage() {
    const savedCatalog = localStorage.getItem('catalog');
    if (savedCatalog) {
      const parsed = JSON.parse(savedCatalog);
      parsed.forEach(item => {
        this.catalog.set(item.id, new JewelryItem(
          item.id, item.name, item.material, item.size, item.style,
          item.color, item.weight, item.price, item.image
        ));
      });
    }

    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      const parsed = JSON.parse(savedFavorites);
      parsed.forEach(item => {
        this.favorites.set(item.id, new JewelryItem(
          item.id, item.name, item.material, item.size, item.style,
          item.color, item.weight, item.price, item.image
        ));
      });
    }

    const savedCart = localStorage.getItem('cart'); 
    if (savedCart) {
      const parsed = JSON.parse(savedCart);
      parsed.forEach(item => {
        this.cart.set(item.id, new JewelryItem(
          item.id, item.name, item.material, item.size, item.style,
          item.color, item.weight, item.price, item.image
        ));
      });
    }
  }

  addItem(item) {
    console.log("Добавление изделия:", item);
    const jewelryItem = new JewelryItem(
      item.id, item.name, item.material, item.size, item.style
    );
    this.catalog.set(item.id, jewelryItem);
    this.saveToLocalStorage();
    this.showLoader(() => this.displayCatalog());
  }

  addToCart(itemId) {
    console.log("Добавление в корзину, ID:", itemId);
    const item = this.catalog.get(itemId);
    if (item && !this.cart.has(itemId)) {
      this.cart.set(itemId, item);
      this.saveToLocalStorage();
      showNotification('Изделие добавлено в корзину!', 'success');
    } else {
      showNotification(
        this.cart.has(itemId) ? 'Изделие уже в корзине!' : 'Изделие не найдено!',
        'error'
      );
    }
  }

  removeFromCart(itemId) {
    console.log("Удаление из корзины, ID:", itemId);
    this.cart.delete(itemId);
    this.saveToLocalStorage();
    showNotification('Изделие удалено из корзины!', 'success');
  }

  searchItem(searchTerm) {
    console.log("Поиск по запросу:", searchTerm);
    if (!searchTerm) return [];
    return Array.from(this.catalog.values()).filter(item =>
      (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.material && item.material.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.size && item.size.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.style && item.style.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }

  addToFavorites(itemId) {
    console.log("Добавление в избранное, ID:", itemId);
    const item = this.catalog.get(itemId);
    if (item && !this.favorites.has(itemId)) {
      this.favorites.set(itemId, item);
      this.saveToLocalStorage();
      showNotification('Товар добавлен в избранное!', 'success');
    } else {
      showNotification(
        this.favorites.has(itemId) ? 'Товар уже в избранном!' : 'Товар не найден!',
        'error'
      );
    }
  }

  removeFromFavorites(itemId) {
    console.log("Удаление из избранного, ID:", itemId);
    this.favorites.delete(itemId);
    this.saveToLocalStorage();
    this.displayFavorites();
    showNotification('Товар удалён из избранного!', 'success');
  }

  removeFromCatalog(itemId) {
    console.log("Удаление изделия с ID:", itemId);
    this.catalog.delete(itemId);
    this.favorites.delete(itemId);
    this.cart.delete(itemId); 
    this.saveToLocalStorage();
    this.showLoader(() => {
      this.displayCatalog();
      this.displayFavorites();
    });
    showNotification(`Изделие с ID ${itemId} удалено`, 'success');
  }

  saveToLocalStorage() {
    localStorage.setItem('catalog', JSON.stringify(Array.from(this.catalog.values())));
    localStorage.setItem('favorites', JSON.stringify(Array.from(this.favorites.values())));
    localStorage.setItem('cart', JSON.stringify(Array.from(this.cart.values()))); 
  }

  showLoader(callback) {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('active');
      setTimeout(() => {
        loader.classList.remove('active');
        if (callback) callback();
      }, 500);
    } else {
      if (callback) callback();
    }
  }

  displayCatalog() {
    const catalogDiv = document.getElementById('catalog');
    if (!catalogDiv) {
        console.error("Элемент #catalog не найден!");
        return;
    }
    catalogDiv.innerHTML = '<h2>Каталог</h2>';
    if (this.catalog.size === 0) {
        catalogDiv.innerHTML += '<p>Каталог пуст.</p>';
        return;
    }

    const style = document.createElement('style');
    style.textContent = `
        .pulse-animation {
            animation: pulse 0.5s ease-in-out infinite alternate;
        }
        @keyframes pulse {
            from { transform: scale(1); box-shadow: 0 0 0 rgba(76, 175, 80, 0); }
            to { transform: scale(1.05); box-shadow: 0 0 10px rgba(76, 175, 80, 0.7); }
        }
    `;
    document.head.appendChild(style);

    this.catalog.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'jewelry-item';
        itemDiv.innerHTML = `
            <div>
                ${item.image ? `<img src="${item.image}" alt="${item.name || 'Изделие'}" style="max-width: 200px; height: auto;">` : ''}
                <h3>${item.name || 'Без названия'} (ID: ${item.id})</h3>
                <p>Материал: ${item.material || 'Не указано'}</p>
                <p>Размер: ${item.size || 'Не указано'}</p>
                <p>Стиль: ${item.style || 'Не указано'}</p>
                ${item.color ? `<p>Цвет: ${item.color}</p>` : ''}
                ${item.weight ? `<p>Вес: ${item.weight}</p>` : ''}
                ${item.price ? `<p>Цена: ${item.price}</p>` : ''}
            </div>
            <button class="add-to-cart-btn" 
                    data-id="${item.id}"
                    data-pulse-delay="2000"
                    data-pulse-count="3"
                    data-pulse-interval="500"
                    data-pulse-pause="3000">
                В корзину
            </button>
            <button class="favorite-heart" data-id="${item.id}">
                <img src="https://img.icons8.com/material-outlined/24/000000/hearts.png" alt="Добавить в избранное">
            </button>
            <button class="delete-btn" data-id="${item.id}">Удалить</button>
        `;
        catalogDiv.appendChild(itemDiv);
    });

    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        initButtonPulsing(button);

        button.addEventListener('click', function(e) {
            const itemId = parseInt(this.getAttribute('data-id'));
            jewelryStore.addToCart(itemId);
            this.classList.remove('pulse-animation');
        });
    });

    function initButtonPulsing(button) {
        const params = {
            initialDelay: button.dataset.pulseDelay ? parseInt(button.dataset.pulseDelay) : 2000,
            pulseCount: button.dataset.pulseCount ? parseInt(button.dataset.pulseCount) : 3,
            pulseInterval: button.dataset.pulseInterval ? parseInt(button.dataset.pulseInterval) : 500,
            pauseDuration: button.dataset.pulsePause ? parseInt(button.dataset.pulsePause) : 2000
        };

        setTimeout(() => {
            startPulsing(button, params);
        }, params.initialDelay);
    }


    function startPulsing(button, {pulseCount, pulseInterval, pauseDuration}) {
        let pulseIteration = 0;
        
        const pulse = () => {
            button.classList.toggle('pulse-animation');
            pulseIteration++;
            
            if (pulseIteration < pulseCount * 2) { 
                setTimeout(pulse, pulseInterval);
            } else {
                button.classList.remove('pulse-animation');
                setTimeout(() => {
                    pulseIteration = 0;
                    startPulsing(button, {pulseCount, pulseInterval, pauseDuration});
                }, pauseDuration);
            }
        };
        
        pulse();
    }

    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
      button.removeEventListener('click', handleAddToCartClick);
      button.addEventListener('click', handleAddToCartClick);
    });

    function handleAddToCartClick(e) {
      const itemId = parseInt(e.target.getAttribute('data-id'));
      jewelryStore.addToCart(itemId);
    }

    document.querySelectorAll('.favorite-heart').forEach(button => {
      button.removeEventListener('click', handleFavoriteClick);
      button.addEventListener('click', handleFavoriteClick);
    });

    function handleFavoriteClick(e) {
      const itemId = parseInt(e.target.closest('button').getAttribute('data-id'));
      jewelryStore.addToFavorites(itemId);
    }

    document.querySelectorAll('.delete-btn').forEach(button => {
      button.removeEventListener('click', handleCatalogRemoveClick);
      button.addEventListener('click', handleCatalogRemoveClick);
    });

    function handleCatalogRemoveClick(e) {
      const itemId = parseInt(e.target.getAttribute('data-id'));
      if (!isNaN(itemId)) {
        jewelryStore.removeFromCatalog(itemId);
      } else {
        showNotification('Некорректный ID', 'error');
      }
    }
  }

  displayFavorites() {
    const favoritesDiv = document.getElementById('favorites-content');
    if (!favoritesDiv) {
      console.error("Элемент #favorites-content не найден!");
      return;
    }
    favoritesDiv.innerHTML = '<h2>Избранное</h2>';
    if (this.favorites.size === 0) {
      favoritesDiv.innerHTML += '<p>Избранное пусто.</p>';
      return;
    }
    this.favorites.forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'favorite-item';
      itemDiv.innerHTML = `
        <div>
          <h3>${item.name || 'Без названия'} (ID: ${item.id})</h3>
          <p>Материал: ${item.material || 'Не указано'}</p>
          <p>Размер: ${item.size || 'Не указано'}</p>
          <p>Стиль: ${item.style || 'Не указано'}</p>
          ${item.color ? `<p>Цвет: ${item.color}</p>` : ''}
          ${item.weight ? `<p>Вес: ${item.weight}</p>` : ''}
          ${item.price ? `<p>Цена: ${item.price}</p>` : ''}
          ${item.image ? `<img src="${item.image}" alt="${item.name || 'Изделие'}" style="max-width: 100px; height: auto;">` : ''}
        </div>
        <button class="remove-btn" data-id="${item.id}">Удалить</button>
      `;
      favoritesDiv.appendChild(itemDiv);
    });

    document.querySelectorAll('.remove-btn').forEach(button => {
      button.removeEventListener('click', handleRemoveClick);
      button.addEventListener('click', handleRemoveClick);
    });

    function handleRemoveClick(e) {
      const itemId = parseInt(e.target.getAttribute('data-id'));
      jewelryStore.removeFromFavorites(itemId);
    }
  }

  displayResults(results) {
    console.log("Отображение результатов поиска:", results);
    const resultsDiv = document.getElementById('search-results');
    if (!resultsDiv) {
      console.error("Элемент #search-results не найден!");
      return;
    }
    resultsDiv.innerHTML = '<h2>Результаты поиска</h2>';
    if (results.length === 0) {
      resultsDiv.innerHTML += '<p>Ничего не найдено.</p>';
      return;
    }
    results.forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'jewelry-item';
      itemDiv.innerHTML = `
        <div>
          <h3>${item.name || 'Без названия'} (ID: ${item.id})</h3>
          <p>Материал: ${item.material || 'Не указано'}</p>
          <p>Размер: ${item.size || 'Не указано'}</p>
          <p>Стиль: ${item.style || 'Не указано'}</p>
          ${item.color ? `<p>Цвет: ${item.color}</p>` : ''}
          ${item.weight ? `<p>Вес: ${item.weight}</p>` : ''}
          ${item.price ? `<p>Цена: ${item.price}</p>` : ''}
          ${item.image ? `<img src="${item.image}" alt="${item.name || 'Изделие'}" style="max-width: 100px; height: auto;">` : ''}
        </div>
      `;
      resultsDiv.appendChild(itemDiv);
    });
  }

  addProperty(itemId, property, value) {
    console.log("Добавление свойства:", { itemId, property, value });
    const item = this.catalog.get(Number(itemId));
    if (item) {
      item.updateProperty(property, value);
      this.saveToLocalStorage();
      this.showLoader(() => this.displayCatalog());
      showNotification(`Свойство ${property} добавлено!`, 'success');
    } else {
      showNotification('Изделие не найдено!', 'error');
    }
  }

  removeProperty(itemId, property) {
    console.log("Удаление свойства:", { itemId, property });
    const item = this.catalog.get(Number(itemId));
    if (item && item[property]) {
      item.removeProperty(property);
      this.saveToLocalStorage();
      this.showLoader(() => this.displayCatalog());
      showNotification(`Свойство ${property} удалено!`, 'success');
    } else {
      showNotification('Свойство или изделие не найдено!', 'error');
    }
  }
}

class EnhancedJewelryStore extends JewelryStore {
  constructor() {
    super();
    this.filters = {};
    this.updateDynamicFilters();
  }

  addDynamicFilter(property) {
    const filterContainer = document.getElementById('dynamic-filters');
    if (!filterContainer) {
      console.error("Элемент #dynamic-filters не найден!");
      return;
    }

    const uniqueValues = [...new Set(
      Array.from(this.catalog.values())
        .map(item => item[property] ? item[property].toString().trim() : null)
    )].filter(val => val);

    if (uniqueValues.length === 0) {
      console.log(`Нет уникальных значений для свойства ${property}`);
      return;
    }

    const filterDiv = document.createElement('div');
    filterDiv.className = 'content-div';
    filterDiv.innerHTML = `
      <select id="filter-${property}">
        <option value="">Все ${property}</option>
        ${uniqueValues.map(val => `<option value="${val}">${val}</option>`).join('')}
      </select>
    `;
    filterContainer.appendChild(filterDiv);

    document.getElementById(`filter-${property}`).addEventListener('change', (e) => {
      this.filters[property] = e.target.value;
      console.log("Фильтры обновлены:", this.filters);
      this.showLoader(() => this.applyFilters());
      showNotification('Фильтры применены!', 'success');
    });
  }

  applyFilters() {
    console.log("Применение фильтров:", this.filters);
    let filteredCatalog = Array.from(this.catalog.values());

    Object.keys(this.filters).forEach(property => {
      if (this.filters[property]) {
        filteredCatalog = filteredCatalog.filter(item => {
          const itemValue = item[property] ? item[property].toString().trim() : null;
          const filterValue = this.filters[property].toString().trim();
          return itemValue && itemValue.toLowerCase() === filterValue.toLowerCase();
        });
      }
    });

    console.log("Отфильтрованный каталог:", filteredCatalog);

    const catalogDiv = document.getElementById('catalog');
    if (!catalogDiv) {
      console.error("Элемент #catalog не найден!");
      return;
    }
    catalogDiv.innerHTML = '<h2>Каталог</h2>';

    if (filteredCatalog.length === 0) {
      catalogDiv.innerHTML += '<p>Нет элементов, соответствующих фильтрам.</p>';
      showNotification('Нет изделий, соответствующих выбранным фильтрам!', 'error');
      return;
    }

    filteredCatalog.forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'jewelry-item';
      itemDiv.innerHTML = `
        <div>
          ${item.image ? `<img src="${item.image}" alt="${item.name || 'Изделие'}" style="max-width: 200px; height: auto;">` : ''}
          <h3>${item.name || 'Без названия'} (ID: ${item.id})</h3>
          <p>Материал: ${item.material || 'Не указано'}</p>
          <p>Размер: ${item.size || 'Не указано'}</p>
          <p>Стиль: ${item.style || 'Не указано'}</p>
          ${item.color ? `<p>Цвет: ${item.color}</p>` : ''}
          ${item.weight ? `<p>Вес: ${item.weight}</p>` : ''}
          ${item.price ? `<p>Цена: ${item.price}</p>` : ''}
        </div>
        <button class="add-to-cart-btn" data-id="${item.id}">В корзину</button>
        <button class="favorite-heart" data-id="${item.id}">
          <img src="https://img.icons8.com/material-outlined/24/000000/hearts.png" alt="Добавить в избранное">
        </button>
        <button class="delete-btn" data-id="${item.id}">Удалить</button>
      `;
      catalogDiv.appendChild(itemDiv);
    });

    console.log("Фильтрованный каталог отрендерен, элементов:", catalogDiv.querySelectorAll('.jewelry-item').length);

    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
      button.removeEventListener('click', handleAddToCartClick);
      button.addEventListener('click', handleAddToCartClick);
    });

    function handleAddToCartClick(e) {
      const itemId = parseInt(e.target.getAttribute('data-id'));
      jewelryStore.addToCart(itemId);
    }

    document.querySelectorAll('.favorite-heart').forEach(button => {
      button.removeEventListener('click', handleFavoriteClick);
      button.addEventListener('click', handleFavoriteClick);
    });

    function handleFavoriteClick(e) {
      const itemId = parseInt(e.target.closest('button').getAttribute('data-id'));
      jewelryStore.addToFavorites(itemId);
    }

    document.querySelectorAll('.delete-btn').forEach(button => {
      button.removeEventListener('click', handleCatalogRemoveClick);
      button.addEventListener('click', handleCatalogRemoveClick);
    });

    function handleCatalogRemoveClick(e) {
      const itemId = parseInt(e.target.getAttribute('data-id'));
      if (!isNaN(itemId)) {
        jewelryStore.removeFromCatalog(itemId);
      } else {
        showNotification('Некорректный ID', 'error');
      }
    }
  }

  updateDynamicFilters() {
    const filterContainer = document.getElementById('dynamic-filters');
    if (!filterContainer) {
      console.error("Элемент #dynamic-filters не найден!");
      return;
    }

    filterContainer.innerHTML = '';
    ['material', 'name'].forEach(property => {
      this.addDynamicFilter(property);
    });
  }

  resetFilters() {
    this.filters = {};
    this.updateDynamicFilters();
    this.showLoader(() => this.displayCatalog());
    showNotification('Фильтры сброшены!', 'success');
  }

  addItem(item) {
    super.addItem(item);
    this.updateDynamicFilters();
  }

  removeFromCatalog(itemId) {
    super.removeFromCatalog(itemId);
    this.updateDynamicFilters();
  }
}

const jewelryStore = new EnhancedJewelryStore();

function showNotification(message, type) {
  console.log("Показ уведомления:", { message, type });
  const notification = document.getElementById('notification');
  if (!notification) {
    console.error("Элемент #notification не найден!");
    return;
  }
  notification.textContent = message;
  notification.className = `show ${type}`;
  setTimeout(() => {
    notification.className = type;
  }, 3000);
}

function addNewItem() {
  console.log("Вызвана функция addNewItem");
  const nameInput = document.getElementById('item-name');
  const materialInput = document.getElementById('item-material');
  const sizeInput = document.getElementById('item-size');
  const styleInput = document.getElementById('item-style');

  const nameRegex = /^[A-Za-zА-Яа-яЁё\s]+$/;
  const materialRegex = /^[A-Za-zА-Яа-яЁё\s]+$/;
  const sizeRegex = /^\d+(?:[.,]\d+)?(?:\s?(см|м))?$/;
  const styleRegex = /^[A-Za-zА-Яа-яЁё\s]+$/;

  const isValid =
    validateInput(nameInput, nameRegex, 'Название обязательно и должно содержать только буквы') &&
    validateInput(materialInput, materialRegex, 'Материал обязателен и должен содержать только буквы') &&
    validateInput(sizeInput, sizeRegex, 'Введите размер, например 17,5 см') &&
    validateInput(styleInput, styleRegex, 'Стиль обязателен и должен содержать только буквы');

  if (!isValid) {
    showNotification('Проверьте правильность заполнения полей!', 'error');
    return;
  }

  const newItem = {
    id: Date.now(),
    name: nameInput.value.trim(),
    material: materialInput.value.trim(),
    size: sizeInput.value.trim(),
    style: styleInput.value.trim()
  };

  jewelryStore.addItem(newItem);
  showNotification('Изделие успешно добавлено!', 'success');

  nameInput.value = '';
  materialInput.value = '';
  sizeInput.value = '';
  styleInput.value = '';
}

function searchJewelry() {
  console.log("Вызвана функция searchJewelry");
  const searchTermInput = document.getElementById('search-term');
  const searchTerm = searchTermInput.value.trim();

  if (!validateInput(searchTermInput, /^.{1,}$/, 'Введите запрос для поиска!')) return;

  const results = jewelryStore.searchItem(searchTerm);
  jewelryStore.displayResults(results);
  showNotification(results.length > 0 ? 'Поиск выполнен!' : 'Ничего не найдено!', results.length > 0 ? 'success' : 'error');
}

function addProperty() {
  console.log("Вызвана функция addProperty");
  const itemIdInput = document.getElementById('property-item-id');
  const propertyInput = document.getElementById('property-name');
  const valueInput = document.getElementById('property-value');

  const itemId = itemIdInput.value.trim();
  const property = propertyInput.value;
  const value = valueInput.value.trim();

  if (isNaN(itemId) || !validateInput(itemIdInput, /^[0-9]+$/, 'Введите корректный ID!')) return;
  if (!validateInput(valueInput, /.{1,}/, 'Введите значение свойства!')) return;

  jewelryStore.addProperty(itemId, property, value);

  if (jewelryStore.catalog.has(Number(itemId))) {
    valueInput.value = '';
    itemIdInput.value = '';
  }
}

function removeProperty() {
  console.log("Вызвана функция removeProperty");
  const itemIdInput = document.getElementById('remove-property-item-id');
  const propertyInput = document.getElementById('remove-property-name');

  const itemId = itemIdInput.value.trim();
  const property = propertyInput.value.trim();

  if (isNaN(itemId) || !validateInput(itemIdInput, /^[0-9]+$/, 'Введите корректный ID!')) return;

  jewelryStore.removeProperty(itemId, property);

  if (jewelryStore.catalog.has(Number(itemId))) {
    itemIdInput.value = '';
  }
}

function validateInput(input, regex, errorMessage) {
  console.log("Валидация:", input.id, "со значением", input.value);
  const errorElement = input.nextElementSibling;
  if (!regex.test(input.value.trim())) {
    input.classList.add('invalid');
    errorElement.textContent = errorMessage;
    errorElement.style.display = 'block';
    return false;
  } else {
    input.classList.remove('invalid');
    errorElement.textContent = '';
    errorElement.style.display = 'none';
    return true;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  console.log("DOM полностью загружен");
  jewelryStore.showLoader(() => {
    jewelryStore.loadFromLocalStorage();
    jewelryStore.displayCatalog();
    jewelryStore.updateDynamicFilters();
  });

  const addItemBtn = document.getElementById('add-item-btn');
  if (addItemBtn) {
    addItemBtn.addEventListener('click', addNewItem);
  }

  const searchBtn = document.getElementById('search-btn');
  if (searchBtn) {
    searchBtn.addEventListener('click', searchJewelry);
  }

  const addPropertyBtn = document.getElementById('add-property-btn');
  if (addPropertyBtn) {
    addPropertyBtn.addEventListener('click', addProperty);
  }

  const removePropertyBtn = document.getElementById('remove-property-btn');
  if (removePropertyBtn) {
    removePropertyBtn.addEventListener('click', removeProperty);
  }

  const resetFilterBtn = document.getElementById('reset-filter-btn');
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      jewelryStore.resetFilters();
    });
  }

  const cartBtn = document.getElementById('cart-btn');
  if (cartBtn) {
    cartBtn.addEventListener('click', () => {
      window.location.href = 'cart.html';
    });
  }

  const favoritesBtn = document.getElementById('favorites-btn');
  const favoritesModal = document.getElementById('favorites-modal');
  const closeBtn = document.querySelector('.close-btn');

  favoritesBtn.addEventListener('click', () => {
    jewelryStore.displayFavorites();
    favoritesModal.classList.add('active');
  });

  closeBtn.addEventListener('click', () => {
    favoritesModal.classList.remove('active');
  });

  favoritesModal.addEventListener('click', (e) => {
    if (e.target === favoritesModal) {
      favoritesModal.classList.remove('active');
    }
  });

  const nameInput = document.getElementById('item-name');
  const materialInput = document.getElementById('item-material');
  const sizeInput = document.getElementById('item-size');
  const styleInput = document.getElementById('item-style');
  const searchTermInput = document.getElementById('search-term');
  const removeItemIdInput = document.getElementById('remove-property-item-id');
  const itemIdInput = document.getElementById('property-item-id');
  const valueInput = document.getElementById('property-value');

  const nameRegex = /^[A-Za-zА-Яа-яЁё\s]+$/;
  const materialRegex = /^[A-Za-zА-Яа-яЁё\s]+$/;
  const sizeRegex = /^\d+(?:[.,]\d+)?(?:\s?(см|м))?$/;
  const styleRegex = /^[A-Za-zА-Яа-яЁё\s]+$/;
  const searchRegex = /^.{1,}$/;
  const itemIdRegex = /^[0-9]+$/;
  const valueRegex = /^.{1,}$/;

  if (nameInput) {
    nameInput.addEventListener('input', () =>
      validateInput(nameInput, nameRegex, 'Название обязательно и должно содержать только буквы')
    );
  }

  if (materialInput) {
    materialInput.addEventListener('input', () =>
      validateInput(materialInput, materialRegex, 'Материал обязателен и должен содержать только буквы')
    );
  }

  if (sizeInput) {
    sizeInput.addEventListener('input', () =>
      validateInput(sizeInput, sizeRegex, 'Введите размер, например 17,5 см')
    );
  }

  if (styleInput) {
    styleInput.addEventListener('input', () =>
      validateInput(styleInput, styleRegex, 'Стиль обязателен и должен содержать только буквы')
    );
  }

  if (searchTermInput) {
    searchTermInput.addEventListener('input', () =>
      validateInput(searchTermInput, searchRegex, 'Введите запрос для поиска!')
    );
  }

  if (itemIdInput) {
    itemIdInput.addEventListener('input', () =>
      validateInput(itemIdInput, itemIdRegex, 'Введите корректный ID!')
    );
  }

  if (removeItemIdInput) {
    removeItemIdInput.addEventListener('input', () =>
      validateInput(removeItemIdInput, itemIdRegex, 'Введите корректный ID!')
    );
  }

  if (valueInput) {
    valueInput.addEventListener('input', () =>
      validateInput(valueInput, valueRegex, 'Введите значение свойства!')
    );
  }
});

function resetSection(sectionId, inputSelectors) {
  const section = document.getElementById(sectionId);
  inputSelectors.forEach(selector => {
    const input = section.querySelector(selector);
    if (input) {
      input.value = '';
      input.classList.remove('invalid');
    }
  });

  section.querySelectorAll('.error-message').forEach(span => {
    span.style.display = 'none';
    span.textContent = '';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('reset-add-item-btn').addEventListener('click', () => {
    resetSection('add-item-section', ['#item-name', '#item-material', '#item-size', '#item-style']);
  });

  document.getElementById('reset-search-btn').addEventListener('click', () => {
    resetSection('search-section', ['#search-term']);
    document.getElementById('search-results').innerHTML = '';
  });

  document.getElementById('reset-property-btn').addEventListener('click', () => {
    resetSection('add-property-section', ['#property-item-id', '#property-value']);
    document.getElementById('property-name').selectedIndex = 0;
  });

  document.getElementById('reset-remove-property-btn').addEventListener('click', () => {
    resetSection('remove-property-section', ['#remove-property-item-id']);
    document.getElementById('remove-property-name').selectedIndex = 0;
  });
});