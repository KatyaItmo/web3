// graphManager.js - управление графиком и кликами (исправленная версия)
const GRAPH_CONFIG = {
    width: 650,
    height: 650,
    padding: 60,
    axisColor: '#e8c8c8',
    gridColor: '#887878',
    pointRadius: 5,
    xMin: -5,
    xMax: 5,
    yMin: -5,
    yMax: 5
};

const RADIUS_COLORS = {
    '1': 'rgba(216, 168, 184, 0.3)',
    '2': 'rgba(168, 216, 184, 0.3)', 
    '3': 'rgba(168, 184, 216, 0.3)',
    '4': 'rgba(216, 216, 168, 0.3)',
    '5': 'rgba(184, 168, 216, 0.3)'
};

let selectedR = [];
let pointsHistory = [];

document.addEventListener('DOMContentLoaded', function() {
    console.log('GraphManager загружен');
    initializeGraph();
    loadHistoryPoints();
	setupTableObserver();
    // Инициализируем выбранный R сразу
    setTimeout(() => {
        updateSelectedR();
        redrawGraph();
    }, 200);
});

// НЕ НУЖНО слушать клики на r-link - JSF уже обновляет через AJAX
// Вместо этого слушаем AJAX события

if (window.jsf && jsf.ajax) {
    jsf.ajax.addOnEvent(function(data) {
        if (data.status === 'success') {
            setTimeout(() => {
                loadHistoryPoints();
                updateSelectedR(); // Обновляем после AJAX
                redrawGraph();
            }, 100);
        }
    });
}

function setupTableObserver() {
    // Наблюдатель за изменениями в таблице
    const tableContainer = document.querySelector('#table-container');
    if (tableContainer) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'childList' || mutation.type === 'subtree') {
                    console.log('Таблица обновлена, загружаем точки...');
                    loadHistoryPoints();
                    redrawGraph();
                }
            });
        });
        
        observer.observe(tableContainer, {
            childList: true,
            subtree: true
        });
        
        console.log('Наблюдатель за таблицей установлен');
    }
}

function updateSelectedR() {
	selectedR = [];
	    const selectedLinks = document.querySelectorAll('.r-link.selected');
	    
	    selectedLinks.forEach(link => {
	        // Ищем span внутри ссылки
	        const span = link.querySelector('span[data-value]');
	        if (span) {
	            const value = span.getAttribute('data-value');
	            if (value) {
	                selectedR.push(value);
	                console.log('Нашли значение в span:', value);
	            }
	        } else {
	            // Если span нет, берем текст
	            const value = link.textContent.trim().replace(/\s+/g, '');
	            if (value && !isNaN(parseFloat(value))) {
	                selectedR.push(value);
	                console.log('Используем текст ссылки:', value);
	            }
	        }
	    });
	
    console.log('Выбраны R для графика:', selectedR);
}

function loadHistoryPoints() {
    pointsHistory = [];
    console.log('=== Загрузка точек через data-атрибуты ===');
    
    // Ищем все элементы, у которых есть атрибут data-x (неважно, td это или span)
    const xElements = document.querySelectorAll('#result-table [data-x]');
    console.log('Найдено элементов с координатами:', xElements.length);
    
    xElements.forEach((el, index) => {
        // Находим строку, в которой лежит этот элемент
        const row = el.closest('tr');
        if (row) {
            // Ищем остальные данные внутри этой же строки
            const yEl = row.querySelector('[data-y]');
            const rEl = row.querySelector('[data-r]');
            const hitEl = row.querySelector('[data-hit]');
            
            if (yEl && rEl) {
                const point = {
                    x: parseFloat(el.getAttribute('data-x')),
                    y: parseFloat(yEl.getAttribute('data-y')),
                    r: rEl.getAttribute('data-r'),
                    hit: hitEl ? hitEl.getAttribute('data-hit') === 'true' : false
                };
                
                if (!isNaN(point.x) && !isNaN(point.y)) {
                    pointsHistory.push(point);
                }
            }
        }
    });
    
    console.log('Итого загружено в историю:', pointsHistory.length);
    return pointsHistory;
}

function initializeGraph() {
    const canvas = document.getElementById('coordinate-plane');
    if (!canvas) {
        console.error('Canvas не найден!');
        return;
    }
    
    console.log('Инициализация графика...');
    
    canvas.width = GRAPH_CONFIG.width;
    canvas.height = GRAPH_CONFIG.height;
    
    canvas.addEventListener('click', function(event) {
        if (selectedR.length === 0) {
            showGraphMessage('Сначала выберите радиус!', 'error');
            return;
        }
        
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        const mathX = pixelToMathX(x);
        const mathY = pixelToMathY(y);
        
        const clampedX = Math.max(-5, Math.min(5, mathX));
        const clampedY = Math.max(-5, Math.min(5, mathY));
        
        sendPointFromGraph(clampedX, clampedY);
    });
    
    console.log('График инициализирован');
}

function sendPointFromGraph(x, y) {
    const roundedX = Math.round(x * 100) / 100;
    const roundedY = Math.round(y * 100) / 100;
    
    console.log('Клик по графику:', { x: roundedX, y: roundedY, radii: selectedR });
    
    // Находим форму графика
    const graphForm = document.getElementById('graphForm');
    if (!graphForm) {
        console.error('Форма графика не найдена');
        return;
    }
    
    // Находим поля формы (пробуем разные способы поиска)
    let graphX = graphForm.querySelector('[id$="graphX"]');
    let graphY = graphForm.querySelector('[id$="graphY"]');
    let graphR = graphForm.querySelector('[id$="graphR"]');
    let submitBtn = graphForm.querySelector('[id$="graphSubmit"]');
    
    // Альтернативный поиск
    if (!graphX) graphX = graphForm.querySelector('input[name*="graphX"]');
    if (!graphY) graphY = graphForm.querySelector('input[name*="graphY"]');
    if (!graphR) graphR = graphForm.querySelector('input[name*="graphR"]');
    if (!submitBtn) submitBtn = graphForm.querySelector('button, input[type="submit"]');
    
    if (graphX && graphY && graphR && submitBtn) {
        // Заполняем значения
        graphX.value = roundedX.toString();
        graphY.value = roundedY.toString();
        graphR.value = selectedR[0]; // Берем первый выбранный радиус
        
        console.log('Отправляем точку:', { x: graphX.value, y: graphY.value, r: graphR.value });
        
        // Отправляем форму
        submitBtn.click();
        
        // Простое сообщение
        const messageDiv = document.createElement('div');
        messageDiv.textContent = `Проверяем точку (${roundedX}, ${roundedY})`;
        messageDiv.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: #e8c8c8;
            color: #1a181a;
            padding: 8px 12px;
            border-radius: 4px;
            z-index: 1000;
            font-size: 13px;
        `;
        document.body.appendChild(messageDiv);
        setTimeout(() => messageDiv.remove(), 2000);
        
    } else {
        console.error('Не все элементы формы графика найдены:', {
            graphX: !!graphX,
            graphY: !!graphY,
            graphR: !!graphR,
            submitBtn: !!submitBtn
        });
        showGraphMessage('Ошибка отправки точки', 'error');
    }
}

function redrawGraph() {
    const canvas = document.getElementById('coordinate-plane');
    if (!canvas) {
        console.error('Canvas не найден при перерисовке!');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('Canvas context не доступен!');
        return;
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawCoordinateSystem(ctx);
    
    selectedR.forEach(r => {
        drawArea(ctx, r);
    });

    drawHistoryPoints(ctx);
    
    console.log('График перерисован');
}

function drawHistoryPoints(ctx) {
    pointsHistory.forEach(point => {
        if (selectedR.includes(point.r)) {
            const x = mathToPixelX(parseFloat(point.x));
            const y = mathToPixelY(parseFloat(point.y));
            
            ctx.beginPath();
            ctx.arc(x, y, GRAPH_CONFIG.pointRadius, 0, Math.PI * 2);
            ctx.fillStyle = point.hit ? '#88c8a8' : '#c88a8a';
            ctx.fill();
            ctx.strokeStyle = point.hit ? '#68a888' : '#a86868';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    });
}

// Остальные вспомогательные функции без изменений...

function calculateScale() {
    const availableWidth = GRAPH_CONFIG.width - 2 * GRAPH_CONFIG.padding;
    const availableHeight = GRAPH_CONFIG.height - 2 * GRAPH_CONFIG.padding;
    
    const scaleX = availableWidth / (GRAPH_CONFIG.xMax - GRAPH_CONFIG.xMin);
    const scaleY = availableHeight / (GRAPH_CONFIG.yMax - GRAPH_CONFIG.yMin);
    
    return Math.min(scaleX, scaleY);
}

function mathToPixelX(mathX) {
    const scale = calculateScale();
    return GRAPH_CONFIG.padding + (mathX - GRAPH_CONFIG.xMin) * scale;
}

function mathToPixelY(mathY) {
    const scale = calculateScale();
    return GRAPH_CONFIG.height - GRAPH_CONFIG.padding - (mathY - GRAPH_CONFIG.yMin) * scale;
}

function pixelToMathX(pixelX) {
    const scale = calculateScale();
    return GRAPH_CONFIG.xMin + (pixelX - GRAPH_CONFIG.padding) / scale;
}

function pixelToMathY(pixelY) {
    const scale = calculateScale();
    return GRAPH_CONFIG.yMax - (pixelY - GRAPH_CONFIG.padding) / scale;
}

function drawCoordinateSystem(ctx) {
    ctx.fillStyle = '#1a181a';
    ctx.fillRect(0, 0, GRAPH_CONFIG.width, GRAPH_CONFIG.height);

    ctx.strokeStyle = GRAPH_CONFIG.gridColor;
    ctx.lineWidth = 0.5;
    
    for (let x = GRAPH_CONFIG.xMin; x <= GRAPH_CONFIG.xMax; x++) {
        const pixelX = mathToPixelX(x);
        ctx.beginPath();
        ctx.moveTo(pixelX, GRAPH_CONFIG.padding);
        ctx.lineTo(pixelX, GRAPH_CONFIG.height - GRAPH_CONFIG.padding);
        ctx.stroke();
    }
    
    for (let y = GRAPH_CONFIG.yMin; y <= GRAPH_CONFIG.yMax; y++) {
        const pixelY = mathToPixelY(y);
        ctx.beginPath();
        ctx.moveTo(GRAPH_CONFIG.padding, pixelY);
        ctx.lineTo(GRAPH_CONFIG.width - GRAPH_CONFIG.padding, pixelY);
        ctx.stroke();
    }

    ctx.strokeStyle = GRAPH_CONFIG.axisColor;
    ctx.lineWidth = 2;

    const xAxisY = mathToPixelY(0);
    ctx.beginPath();
    ctx.moveTo(GRAPH_CONFIG.padding, xAxisY);
    ctx.lineTo(GRAPH_CONFIG.width - GRAPH_CONFIG.padding, xAxisY);
    ctx.stroke();

    const yAxisX = mathToPixelX(0);
    ctx.beginPath();
    ctx.moveTo(yAxisX, GRAPH_CONFIG.padding);
    ctx.lineTo(yAxisX, GRAPH_CONFIG.height - GRAPH_CONFIG.padding);
    ctx.stroke();

    drawArrow(ctx, GRAPH_CONFIG.width - GRAPH_CONFIG.padding, xAxisY, 8, 0);
    drawArrow(ctx, yAxisX, GRAPH_CONFIG.padding, 8, -Math.PI / 2);

    drawLabels(ctx);
}

function drawArrow(ctx, x, y, size, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-size, -size / 2);
    ctx.lineTo(-size, size / 2);
    ctx.closePath();
    ctx.fillStyle = GRAPH_CONFIG.axisColor;
    ctx.fill();
    
    ctx.restore();
}

function drawLabels(ctx) {
    ctx.fillStyle = GRAPH_CONFIG.axisColor;
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
	
    for (let i = -5; i <= 5; i++) {
        if (i === 0) continue;

        const pixelX = mathToPixelX(i);
        const pixelY = mathToPixelY(0);
        ctx.fillText(i.toString(), pixelX, pixelY + 20);

        const pixelX2 = mathToPixelX(0);
        const pixelY2 = mathToPixelY(i);
        ctx.fillText(i.toString(), pixelX2 - 20, pixelY2);
    }
    
    ctx.fillText('0', mathToPixelX(0) - 12, mathToPixelY(0) + 15);
    ctx.fillText('X', GRAPH_CONFIG.width - GRAPH_CONFIG.padding + 25, mathToPixelY(0));
    ctx.fillText('Y', mathToPixelX(0), GRAPH_CONFIG.padding - 25);
}

function drawArea(ctx, r) {
    const radius = parseFloat(r);
    const areaColor = RADIUS_COLORS[r] || RADIUS_COLORS['1'];
    
    ctx.fillStyle = areaColor;
    ctx.strokeStyle = areaColor.replace('0.3', '0.7');
    ctx.lineWidth = 2;
    
    const centerX = mathToPixelX(0);
    const centerY = mathToPixelY(0);
    const scale = calculateScale();
    
    // 1. 1-я четверть (x≥0, y≥0): четверть круга радиусом R/2
    const quarterRadiusPixels = (radius/2) * scale;
    ctx.beginPath();
    ctx.arc(centerX, centerY, quarterRadiusPixels, -Math.PI/2, 0, false); // От -90° до 0° (правый верхний квадрант)
    ctx.lineTo(centerX, centerY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // 2. 3-я четверть (x≤0, y≤0): прямоугольник (0,0) - (-R, -R/2)
    // В canvas: y≤0 = ВЫШЕ центра
    const rectStartX = mathToPixelX(-radius); // -R (левее центра)
    const rectEndY = mathToPixelY(-radius/2); // -R/2 (ВЫШЕ центра)
    ctx.beginPath();
    ctx.rect(rectStartX, centerY, centerX - rectStartX, rectEndY - centerY);
    ctx.fill();
    ctx.stroke();
    
    // 3. 4-я четверть (x≥0, y≤0): треугольник (0,0) - (0, -R) - (R/2, 0) ← ОТРАЖЕННЫЙ!
    // Отражаем относительно OY: (-R/2, 0) → (R/2, 0)
    ctx.beginPath();
    ctx.moveTo(centerX, centerY); // (0,0)
    ctx.lineTo(mathToPixelX(radius/2), centerY); // (R/2, 0) ← ПРАВЕЕ центра (отражение!)
    ctx.lineTo(centerX, mathToPixelY(-radius)); // (0, -R) ← ВЫШЕ центра
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // 4. 2-я четверть (x≤0, y≥0): пусто - ничего не рисуем
}

function showGraphMessage(message, type) {
    const color = type === 'error' ? '#c88a8a' : '#88c8a8';
    const div = document.createElement('div');
    div.style.cssText = `position:fixed; top:20px; right:20px; background:${color}; color:#1a181a; padding:12px; border-radius:8px; z-index:1000; font-weight:bold;`;
    div.textContent = message;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}

window.addEventListener('resize', function() {
    setTimeout(redrawGraph, 100);
});

// Добавляем функцию для ручного обновления из консоли
window.updateGraph = function() {
    loadHistoryPoints();
    updateSelectedR();
    redrawGraph();
};