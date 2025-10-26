document.addEventListener('DOMContentLoaded', function() {
    verificarAutenticacion();
    cargarMisPrestamosActivos();

    // Event listeners para pestañas
    document.getElementById('activos-tab').addEventListener('click', cargarMisPrestamosActivos);
    document.getElementById('historial-tab').addEventListener('click', cargarMiHistorial);

    // Event listener para logout
    document.getElementById('btnLogout').addEventListener('click', function() {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });
});

function verificarAutenticacion() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const jwt = parseJwt(token);
    if (!jwt || jwt.role === 'BIBLIOTECARIO') {
        window.location.href = 'admin-dashboard.html';
    }
}

function cargarMisPrestamosActivos() {
    const token = localStorage.getItem('token');
    const jwt = parseJwt(token);
    const userId = jwt.userId;

    fetch(`http://localhost:4000/api/prestamo/usuario/${userId}`, {
        headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(prestamos => {
        const prestamosActivos = prestamos.filter(p => p.estado_prestamo === 'ACTIVO');
        mostrarMisPrestamos(prestamosActivos, 'misPrestamosActivos');
    })
    .catch(error => {
        console.error('Error cargando mis préstamos activos:', error);
        mostrarMensajeError('Error al cargar préstamos activos');
    });
}

function cargarMiHistorial() {
    const token = localStorage.getItem('token');
    const jwt = parseJwt(token);
    const userId = jwt.userId;

    fetch(`http://localhost:4000/api/prestamo/usuario/${userId}`, {
        headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(prestamos => {
        mostrarMisPrestamos(prestamos, 'miHistorialPrestamos');
    })
    .catch(error => {
        console.error('Error cargando mi historial:', error);
        mostrarMensajeError('Error al cargar historial de préstamos');
    });
}

function mostrarMisPrestamos(prestamos, containerId) {
    const container = document.getElementById(containerId);

    if (prestamos.length === 0) {
        container.innerHTML = '<p class="text-center mt-4">No tienes préstamos en esta categoría</p>';
        return;
    }

    let html = '';
    prestamos.forEach(prestamo => {
        const fechaSalida = new Date(prestamo.fch_salida_libro).toLocaleDateString('es-ES');
        const fechaEstimada = new Date(prestamo.fch_devolucion_estimada).toLocaleDateString('es-ES');
        const fechaReal = prestamo.fch_devolucion_real ?
            new Date(prestamo.fch_devolucion_real).toLocaleDateString('es-ES') : 'Pendiente';

        // Calcular días restantes o días de retraso
        const hoy = new Date();
        const fechaEstimadaDate = new Date(prestamo.fch_devolucion_estimada);
        const diasRestantes = Math.ceil((fechaEstimadaDate - hoy) / (1000 * 60 * 60 * 24));

        let estadoClass = 'bg-secondary';
        let estadoTexto = prestamo.estado_prestamo;
        let diasInfo = '';

        if (prestamo.estado_prestamo === 'ACTIVO') {
            if (diasRestantes < 0) {
                estadoClass = 'bg-danger';
                estadoTexto = 'VENCIDO';
                diasInfo = `<small class="text-danger">${Math.abs(diasRestantes)} días de retraso</small>`;
            } else if (diasRestantes <= 3) {
                estadoClass = 'bg-warning';
                estadoTexto = 'POR VENCER';
                diasInfo = `<small class="text-warning">${diasRestantes} días restantes</small>`;
            } else {
                estadoClass = 'bg-success';
                estadoTexto = 'ACTIVO';
                diasInfo = `<small class="text-muted">${diasRestantes} días restantes</small>`;
            }
        } else {
            estadoClass = 'bg-info';
            diasInfo = `<small class="text-muted">Devuelto: ${fechaReal}</small>`;
        }

        html += `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-8">
                            <h5 class="card-title">${prestamo.reserva.libro.titulo}</h5>
                            <p class="card-text mb-1">
                                <strong>Autor:</strong> ${prestamo.reserva.libro.autor}<br>
                                <strong>Fecha de salida:</strong> ${fechaSalida}<br>
                                <strong>Fecha de devolución estimada:</strong> ${fechaEstimada}<br>
                                ${diasInfo}
                            </p>
                        </div>
                        <div class="col-md-4 text-end">
                            <span class="badge ${estadoClass} mb-2">${estadoTexto}</span>
                            ${prestamo.estado_prestamo === 'ACTIVO' ?
                                `<button class="btn btn-sm btn-outline-primary" onclick="verDetallesPrestamo(${prestamo.id})">
                                    Ver Detalles
                                </button>` :
                                `<small class="text-muted">Completado</small>`
                            }
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function verDetallesPrestamo(prestamoId) {
    // Aquí podrías abrir un modal con más detalles del préstamo
    fetch(`http://localhost:4000/api/prestamo/${prestamoId}`, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('token'),
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(prestamo => {
        // Mostrar detalles en un modal o alert
        const detalles = `
            Libro: ${prestamo.reserva.libro.titulo}
            Autor: ${prestamo.reserva.libro.autor}
            Fecha de salida: ${new Date(prestamo.fch_salida_libro).toLocaleDateString('es-ES')}
            Fecha estimada: ${new Date(prestamo.fch_devolucion_estimada).toLocaleDateString('es-ES')}
            Estado: ${prestamo.estado_prestamo}
        `;
        alert('Detalles del Préstamo:\n\n' + detalles);
    })
    .catch(error => {
        console.error('Error cargando detalles:', error);
        mostrarMensajeError('Error al cargar detalles del préstamo');
    });
}

function mostrarMensajeError(mensaje) {
    // Crear toast de error
    const toastHtml = `
        <div class="toast align-items-center text-white bg-danger border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">${mensaje}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    mostrarToast(toastHtml);
}

function mostrarToast(toastHtml) {
    // Crear contenedor de toasts si no existe
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }

    // Agregar toast
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);

    // Mostrar toast
    const toastElement = toastContainer.lastElementChild;
    const toast = new bootstrap.Toast(toastElement);
    toast.show();

    // Remover toast después de que se oculte
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

// Función parseJwt
function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}