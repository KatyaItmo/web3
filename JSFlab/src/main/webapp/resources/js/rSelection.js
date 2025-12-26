document.addEventListener('DOMContentLoaded', function() {
    console.log('Immediate R Selection загружен');
    
    // Вешаем обработчики на ссылки R
    const rLinks = document.querySelectorAll('.r-link');
    rLinks.forEach(link => {
        link.addEventListener('click', function(event) {
            // Немедленно обновляем визуальное выделение
            document.querySelectorAll('.r-link').forEach(l => {
                l.classList.remove('selected');
            });
            this.classList.add('selected');
            
            console.log('R выбрано:', this.getAttribute('data-value'));
        });
    });
    
    console.log('Обработчики для R установлены');
});