class JewelryItem {
    constructor(id, name, material, size, style, color = null, weight = null, price = null, image = null) {
      this.id = id;
      this.name = name;
      this.material = material;
      this.size = size;
      this.style = style;
      this.color = color;
      this.weight = weight;
      this.price = this.validatePrice(price);
      this.image = image;
    }

    validatePrice(price) {
      const num = Number(price);
      return Number.isFinite(num) && num >= 0 ? num : 0;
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

  const priceHandler = {
    data: [],
    
    initDataFromCart(cart) {
      this.data = Array.from(cart.values()).map(item => item.price || 0);
    },
    
    logData() {
      const message = `Текущие цены: [${this.data.join(', ')}]`;
      logToDemoConsole(message);
      return this;
    },
    
    processData(factor) {
      this.data = this.data.map(item => item * factor);
      logToDemoConsole(`Применён коэффициент ${factor}`);
      return this;
    },
    
    loadData() {
      return new Promise(resolve => {
        logToDemoConsole("Имитация загрузки... (1.5 сек)");
        setTimeout(() => {
          this.initDataFromCart(cartManager.cart);
          logToDemoConsole(`Данные обновлены: [${this.data.join(', ')}]`);
          resolve(this.data);
        }, 1500);
      });
    }
  };

  function logToDemoConsole(message) {
    const consoleEl = document.getElementById('demo-console');
    const entry = document.createElement('div');
    entry.textContent = message;
    consoleEl.appendChild(entry);
    console.log(message);
  }

  function showLoader(show) {
    const loader = document.getElementById('loader');
    loader.style.display = show ? 'block' : 'none';
  }

  function showNotification(message, type) {
    try {
      const notification = document.getElementById('notification');
      if (!notification) return;
      
      notification.textContent = message;
      notification.className = `show ${type}`;
      setTimeout(() => {
        notification.className = type;
      }, 3000);
    } catch (e) {
      console.error('Ошибка показа уведомления:', e);
    }
  }

  class CartManager {
    constructor() {
      this.cart = new Map();
      this.priceHandler = Object.create(priceHandler);
      this.currentFactor = 1;
      this.loadFromLocalStorage();
      this.displayCart();
    }

    async applyDiscountToStyle(style) {
      try {
        const targetStyle = style.toLowerCase();
        const targetItems = Array.from(this.cart.values())
          .filter(item => item.style?.toLowerCase() === targetStyle);
    
        if (targetItems.length === 0) {
          showNotification(`Стиль "${style}" не найден!`, 'error');
          return false;
        }
    
        this.priceHandler.data = targetItems.map(item => item.price);
        this.priceHandler.processData(this.currentFactor);
        
        targetItems.forEach((item, index) => {
          item.finalPrice = this.priceHandler.data[index];
        });
    
        this.displayCart();
        showNotification(`Скидка применена к стилю "${style}"!`, 'success');
        return true;
      } catch (error) {
        console.error('Ошибка применения скидки:', error);
        showNotification('Ошибка применения скидки', 'error');
        return false;
      }
    }
    
    async applyDiscountToAll() {
      try {
        await this.priceHandler.loadData();
        this.priceHandler.processData(this.currentFactor);
        
        Array.from(this.cart.values()).forEach((item, index) => {
          item.finalPrice = this.priceHandler.data[index];
        });
    
        this.displayCart();
        return true;
      } catch (error) {
        console.error('Ошибка применения скидки:', error);
        throw error;
      }
    }

    loadFromLocalStorage() {
      try {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          parsed.forEach(item => {
            if (item && item.id) {
              this.cart.set(item.id, new JewelryItem(
                item.id,
                item.name,
                item.material,
                item.size,
                item.style,
                item.color,
                item.weight,
                item.price,
                item.image
              ));
            }
          });
        }
      } catch (e) {
        console.error('Ошибка загрузки корзины:', e);
      }
    }

    saveToLocalStorage() {
      localStorage.setItem('cart', JSON.stringify(Array.from(this.cart.values())));
    }

    removeFromCart(itemId) {
      this.cart.delete(itemId);
      this.saveToLocalStorage();
      this.displayCart();
      showNotification('Изделие удалено из корзины!', 'success');
    }

    calculateTotalPrice() {
      try {
        const total = Array.from(this.cart.values())
          .slice(0, 5)
          .reduce((sum, item) => {
            const price = item.finalPrice !== undefined ? item.finalPrice : item.price;
            return sum + (Number.isFinite(price) ? price : 0);
          }, 0);
        
        return total.toFixed(2);
      } catch (e) {
        console.error('Ошибка расчета суммы:', e);
        return '0.00';
      }
    }

    displayCart() {
      try {
        const cartBody = document.getElementById('cart-body');
        if (!cartBody) throw new Error('Элемент корзины не найден');

        cartBody.innerHTML = this.cart.size === 0 
          ? '<tr><td colspan="7">Корзина пуста.</td></tr>'
          : Array.from(this.cart.values()).slice(0, 5).map(item => {
              const price = item.price || 0;
              const finalPrice = item.finalPrice !== undefined ? item.finalPrice : price;
              
              return `
                <tr data-id="${item.id}">
                  <td>${item.name || 'Без названия'}</td>
                  <td>${item.material || 'Не указано'}</td>
                  <td>${item.size || 'Не указано'}</td>
                  <td>${item.style || 'Не указано'}</td>
                  <td>${price.toFixed(2)}</td>
                  <td class="final-price">${finalPrice.toFixed(2)}</td>
                  <td><button class="remove-from-cart-btn" data-id="${item.id}">Удалить</button></td>
                </tr>
              `;
            }).join('');

        this.updateTotalDisplay();
        this.setupRemoveButtons();
      } catch (error) {
        console.error('Ошибка отображения корзины:', error);
        const cartBody = document.getElementById('cart-body');
        if (cartBody) cartBody.innerHTML = '<tr><td colspan="7">Ошибка загрузки корзины</td></tr>';
      }
    }

    updateTotalDisplay() {
      const totalElement = document.getElementById('total-price');
      if (totalElement) {
        totalElement.innerHTML = `Итоговая сумма: <span>${this.calculateTotalPrice()}</span>`;
      }
    }

    setupRemoveButtons() {
      document.querySelectorAll('.remove-from-cart-btn').forEach(button => {
        button.addEventListener('click', (e) => {
          const itemId = parseInt(e.target.getAttribute('data-id'));
          if (!isNaN(itemId)) this.removeFromCart(itemId);
        });
      });
    }

    resetDiscounts() {
      Array.from(this.cart.values()).forEach(item => {
        delete item.finalPrice;
      });
      this.displayCart();
      showNotification('Все скидки сброшены!', 'success');
    }
    
    highlightMostExpensive() {
      try {
        const items = Array.from(this.cart.values());
        if (items.length === 0) return;

        const mostExpensive = items.reduce((max, item) => {
          const price = item.finalPrice !== undefined ? item.finalPrice : item.price;
          const maxPrice = max.finalPrice !== undefined ? max.finalPrice : max.price;
          return price > maxPrice ? item : max;
        }, items[0]);

        document.querySelectorAll('#cart-body tr').forEach(row => {
          row.classList.remove('highlight');
        });

        const row = document.querySelector(`#cart-body tr[data-id="${mostExpensive.id}"]`);
        if (row) row.classList.add('highlight');
      } catch (e) {
        console.error('Ошибка поиска самого дорогого:', e);
      }
    }
  }

  const cartManager = new CartManager();

  async function applyDiscountToAllWithUI() {
    const loader = document.querySelector('.loader-overlay');
    try {
      loader.style.display = 'flex';
      
      showNotification('Идёт расчёт скидки...', 'info');
      
      await new Promise(resolve => setTimeout(resolve, 800));
      
      await cartManager.applyDiscountToAll();

      document.querySelectorAll('.final-price').forEach(el => {
        el.classList.add('price-update-animation');
        setTimeout(() => el.classList.remove('price-update-animation'), 1000);
      });
      
      showNotification('Скидка успешно применена!', 'success');
      
    } catch (error) {
      console.error('Ошибка:', error);
      showNotification('Ошибка при расчёте скидки', 'error');
    } finally {
      loader.style.display = 'none';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('recalculate-type-btn')?.addEventListener('click', () => {
      const style = prompt("Введите стиль изделия для пересчёта:");
      if (style) cartManager.applyDiscountToStyle(style);
    });

    document.getElementById('recalculate-group-btn')?.addEventListener('click', () => {
      applyDiscountToAllWithUI();
    });

    document.getElementById('highlight-max-btn')?.addEventListener('click', () => {
      cartManager.highlightMostExpensive();
    });

    document.getElementById('reset-discounts-btn')?.addEventListener('click', () => {
      cartManager.resetDiscounts();
    });

    document.getElementById('discount-factor')?.addEventListener('change', (e) => {
      const factor = parseFloat(e.target.value);
      cartManager.currentFactor = Number.isFinite(factor) ? Math.max(0, Math.min(1, factor)) : 1;
    });

    document.getElementById('back-to-main-btn')?.addEventListener('click', () => {
      window.location.href = 'main.html';
    });

    document.getElementById('back-to-catalog-btn')?.addEventListener('click', () => {
      window.location.href = 'task6.html';
    });

    document.getElementById('demo-bind-btn').addEventListener('click', () => {
      document.getElementById('demo-console').innerHTML = '';
      priceHandler.initDataFromCart(cartManager.cart);
      
      const brokenLog = priceHandler.logData;
      try {
        logToDemoConsole("Попытка вызова без контекста:");
        brokenLog();
      } catch (e) {
        logToDemoConsole(`Ошибка: ${e.message}`);
      }
      
      logToDemoConsole("\nРешение через bind():");
      const fixedLog = priceHandler.logData.bind(priceHandler);
      fixedLog();
    });

    document.getElementById('demo-call-btn').addEventListener('click', () => {
        const consoleEl = document.getElementById('demo-console');
        consoleEl.innerHTML = '';

        priceHandler.data = [1, 2, 3, 4, 5];
        priceHandler.logData();

        logToDemoConsole("\ncall() с коэффициентом 2:");
        priceHandler.processData.call(priceHandler, 2);
        priceHandler.logData();
        
        logToDemoConsole("\napply() с коэффициентом [3]:");
        priceHandler.processData.apply(priceHandler, [3]);
        priceHandler.logData();
    });

    document.getElementById('demo-async-btn').addEventListener('click', async () => {
        const consoleEl = document.getElementById('demo-console');
        consoleEl.innerHTML = '';
        
        logToDemoConsole("=== Демонстрация асинхронной цепочки и передачи методов ===");
        
        try {
            const progressBar = document.createElement('div');
            progressBar.style.width = '0%';
            progressBar.style.height = '5px';
            progressBar.style.backgroundColor = 'gold';
            progressBar.style.margin = '5px 0';
            progressBar.style.transition = 'width 0.5s';
            consoleEl.appendChild(progressBar);
    
            logToDemoConsole("\n1. Загружаем данные...");
            progressBar.style.width = '25%';
            await priceHandler.loadData(); 
            
            logToDemoConsole("\n2. Обрабатываем данные...");
            progressBar.style.width = '50%';
            const factor = parseFloat(document.getElementById('discount-factor').value) || 1;
            
            priceHandler.processData(factor);
            
            const processData = () => priceHandler.processData(factor);
            processData();
            
            logToDemoConsole("\n3. Проверяем результаты...");
            progressBar.style.width = '75%';
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const logResults = priceHandler.logData.bind(priceHandler);
            logResults();
    
            logToDemoConsole("\n4. Операция завершена!");
            progressBar.style.width = '100%';
            priceHandler.logData();
            
            setTimeout(() => {
                progressBar.style.opacity = '0';
                setTimeout(() => progressBar.remove(), 500);
            }, 2000);
            
        } catch (error) {
            logToDemoConsole(`\nОшибка: ${error.message}`);
            if (progressBar) progressBar.style.backgroundColor = 'red';
        }
    });

    document.getElementById('demo-reset-btn').addEventListener('click', () => {
      document.getElementById('demo-console').innerHTML = '';
      priceHandler.data = [];
      logToDemoConsole("Демо-данные сброшены");
    });
  });