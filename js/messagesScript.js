fetch('js/messages.json') 
    .then(res => res.json())
    .then(data => {
    const container = document.getElementById('messageList');
    if (!data || data.length === 0) {
        container.innerHTML = '<p>Сообщений пока нет.</p>';
        return;
    }

    container.innerHTML = data.map(msg => `
        <div class="message-item">
        <h4>${msg.name} (${msg.email})</h4>
        <p><strong>Раздел:</strong> ${msg.interest}</p>
        <p><strong>Дата:</strong> ${new Date(msg.date).toLocaleString()}</p>
        <p><strong>Сообщение:</strong> ${msg.message}</p>
        <p><strong>Статус:</strong> ${msg.status}</p>
        </div>
    `).join('');
    })
    .catch(err => {
    document.getElementById('messageList').innerHTML = '<p>Ошибка при загрузке сообщений.</p>';
    console.error(err);
    });