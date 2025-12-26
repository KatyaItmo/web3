// pointValidator.js - ТОЛЬКО валидация формы
var PointValidator = {
    init: function() {
        console.log('PointValidator инициализирован');
        this.initXCheckboxes();
        this.setupForm();
    },
    
    initXCheckboxes: function() {
        console.log('Инициализация X чекбоксов...');
        
        const xCheckboxes = document.querySelectorAll('.x-checkbox');
        
        xCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateSelectedX();
            });
        });
        
        console.log('X чекбоксы инициализированы');
    },
    
    setupForm: function() {
        const pointForm = document.querySelector('form[id$="pointForm"]');
        if (!pointForm) return;
        
        const submitButton = pointForm.querySelector('button[type="submit"], input[type="submit"]');
        if (submitButton) {
            submitButton.addEventListener('click', (e) => {
                if (!this.validateForm(pointForm)) {
                    e.preventDefault();
                }
            });
        }
    },
    
    validateForm: function(form) {
        const xValid = this.validateX();
        if (!xValid.valid) {
            this.showError(xValid.message);
            return false;
        }
        
        const yValid = this.validateY(form);
        if (!yValid.valid) {
            this.showError(yValid.message);
            return false;
        }
        
        const rValid = this.validateR();
        if (!rValid.valid) {
            this.showError(rValid.message);
            return false;
        }
        
        console.log('Все поля валидны!');
        return true;
    },
    
    validateX: function() {
        console.log('Валидация X...');
        
        const xCheckboxes = document.querySelectorAll('.x-checkbox:checked');
        const selectedValues = [];
        
        xCheckboxes.forEach(checkbox => {
            const value = checkbox.getAttribute('data-value');
            if (value) {
                selectedValues.push(value);
            }
        });
        
        console.log('Выбранные X:', selectedValues);
        
        if (selectedValues.length === 0) {
            return {valid: false, message: 'Выберите хотя бы одно значение X'};
        }
        
        console.log('X валидно');
        return {valid: true, values: selectedValues};
    },
    
    updateSelectedX: function() {
        console.log('Обновление массива X...');

        const xValid = this.validateX();
        
        if (xValid.valid) {
            this.updateHiddenXField(xValid.values);
        } else {
            this.updateHiddenXField([]);
        }
        
        return xValid.valid ? xValid.values : [];
    },
    
    updateHiddenXField: function(xValues) {
        const hiddenField = document.querySelector('[id$="selectedX"]');
        
        if (hiddenField) {
            const csvString = xValues.join(',');
            hiddenField.value = csvString;
            
            console.log('X сохранен в скрытое поле:', csvString);
        } else {
            console.error('Скрытое поле selectedX не найдено!');
        }
    },
    
    validateY: function(form) {
        console.log('Валидация Y...');
        
        const yInput = form.querySelector('.y-text');
        
        if (!yInput) {
            return { valid: false, message: 'Поле Y не найдено' };
        }
        
        const originalValue = yInput.value.trim();
        
        if (originalValue === '') {
            return { valid: false, message: 'Введите значение Y' };
        }
        
        const normalizedValue = originalValue.replace(',', '.');
        const yNumber = parseFloat(normalizedValue);
        
        if (isNaN(yNumber)) {
            return { valid: false, message: 'Y должен быть числом' };
        }
        if (yNumber < -5 || yNumber > 3) {
            return { valid: false, message: 'Y должен быть в диапазоне (-5, 3)' };
        }
        
        console.log('Y валидно');
        return {valid: true};
    },
      
    validateR: function() {
        console.log('Валидация R...');
        
        const selectedLink = document.querySelector('.r-link.selected');
        
        if (!selectedLink) {
            return {valid: false, message: 'Выберите значение R'};
        }
        console.log('R валидно');
        return { valid: true};
    },
    
    showError: function(message) {
        const div = document.createElement('div');
        div.textContent = message;
        div.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ffcccc;
            color: #cc0000;
            padding: 10px 15px;
            border-radius: 5px;
            border: 1px solid #ff9999;
            z-index: 9999;
        `;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 3000);
    }
};

document.addEventListener('DOMContentLoaded', function() {
    if (window.PointValidator) {
        PointValidator.init();
    }
});