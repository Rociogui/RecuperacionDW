const API_URL = 'http://localhost:3000/api';

const btnConsultar = document.getElementById('btnConsultar');
const resultadoDiv = document.getElementById('resultado');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const historialDiv = document.getElementById('historial');

// Event listener para el botón de consulta
btnConsultar.addEventListener('click', consultarTipoCambio);

// Cargar historial al inicio
cargarHistorial();

async function consultarTipoCambio() {
    try {
        // Mostrar loading y ocultar error
        btnConsultar.disabled = true;
        loadingDiv.style.display = 'block';
        errorDiv.style.display = 'none';
        
        const response = await fetch(`${API_URL}/tipo-cambio`);
        const data = await response.json();
        
        if (data.success) {
            mostrarResultado(data.data);
            cargarHistorial();
        } else {
            mostrarError(data.error || 'Error al consultar el tipo de cambio');
        }
    } catch (error) {
        mostrarError('Error de conexión con el servidor. Verifica que el servidor esté corriendo.');
        console.error('Error:', error);
    } finally {
        btnConsultar.disabled = false;
        loadingDiv.style.display = 'none';
    }
}

function mostrarResultado(data) {
    resultadoDiv.innerHTML = `
        <div class="dato-tipo-cambio">
            <p class="fecha-label">Fecha:</p>
            <p class="fecha-valor">${formatearFecha(data.fecha)}</p>
            <p class="tipo-cambio-label">Tipo de Cambio:</p>
            <p class="tipo-cambio-valor">Q ${data.tipoCambio.toFixed(4)}</p>
            <p class="moneda">USD a GTQ</p>
        </div>
    `;
}

function mostrarError(mensaje) {
    errorDiv.textContent = mensaje;
    errorDiv.style.display = 'block';
}

async function cargarHistorial() {
    try {
        const response = await fetch(`${API_URL}/historial`);
        const data = await response.json();
        
        if (data.success && data.data.length > 0) {
            historialDiv.innerHTML = data.data.map(item => `
                <div class="historial-item">
                    <div class="historial-fecha">
                        Consultado: ${formatearFechaHora(item.fecha_consulta)}
                    </div>
                    <div class="historial-datos">
                        <div>
                            <div style="font-size: 0.9rem; color: #666;">
                                ${formatearFecha(item.fecha_tipo_cambio)}
                            </div>
                            <div class="historial-tipo-cambio">
                                Q ${parseFloat(item.tipo_cambio).toFixed(4)}
                            </div>
                        </div>
                        <div class="historial-origen">${item.origen_api}</div>
                    </div>
                </div>
            `).join('');
        } else {
            historialDiv.innerHTML = '<p class="info-text">No hay consultas previas</p>';
        }
    } catch (error) {
        console.error('Error al cargar historial:', error);
        historialDiv.innerHTML = '<p class="info-text">Error al cargar el historial</p>';
    }
}

function formatearFecha(fecha) {
    const date = new Date(fecha);
    const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('es-GT', opciones);
}

function formatearFechaHora(fecha) {
    const date = new Date(fecha);
    const opciones = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('es-GT', opciones);
}
