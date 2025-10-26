document.addEventListener('DOMContentLoaded', function() {
    verificarAutenticacion();
    cargarEstadisticasGenerales();
    cargarLibrosMasPrestados();
    cargarUsuariosMasActivos();
    cargarReservasPorMes();
    // cargarPrestamosVencidos();

    // Event listener para cambio de año
    document.getElementById('yearSelector').addEventListener('change', function() {
        cargarReservasPorMes();
    });

    // Event listener para logout
    document.getElementById('btnLogout').addEventListener('click', function() {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });

    // Event listener para descargar PDF
    document.getElementById('btnDescargarPDF').addEventListener('click', function() {
        descargarPDF();
    });
});

function verificarAutenticacion() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const jwt = parseJwt(token);
    if (!jwt || jwt.role !== 'BIBLIOTECARIO') {
        window.location.href = 'busqueda.html';
    }
}

// Función para descargar reporte PDF
function descargarPDF() {
    fetch('http://localhost:4000/api/reportes/descargar-pdf', {
        method: 'GET',
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('token')
        }
    })
    .then(response => {
        if (response.ok) {
            return response.blob();
        } else {
            throw new Error('Error al descargar el PDF');
        }
    })
    .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'reporte-biblioteca.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        alert('Reporte PDF descargado exitosamente');
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error al descargar el reporte PDF: ' + error.message);
    });
}

function cargarEstadisticasGenerales() {
    fetch('http://localhost:4000/api/reportes/estadisticas-generales', {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('token'),
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        document.getElementById('totalLibros').textContent = data.totalLibros || 0;
        document.getElementById('totalUsuarios').textContent = data.totalUsuarios || 0;
        document.getElementById('prestamosActivos').textContent = data.totalPrestamosActivos || 0;
        document.getElementById('prestamosVencidos').textContent = data.totalPrestamosVencidos || 0;
    })
    .catch(error => {
        console.error('Error cargando estadísticas:', error);
    });
}

function cargarLibrosMasPrestados() {
    fetch('http://localhost:4000/api/reportes/libros-mas-prestados?limite=10', {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('token'),
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        const labels = data.map(item => item.titulo || 'Sin título');
        const values = data.map(item => item.cantidadReservas || 0);

        crearGraficoBarras('librosMasPrestadosChart', 'Libros Más Prestados', labels, values);
    })
    .catch(error => {
        console.error('Error cargando libros más prestados:', error);
    });
}

function cargarUsuariosMasActivos() {
    fetch('http://localhost:4000/api/reportes/usuarios-mas-activos?limite=10', {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('token'),
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        const labels = data.map(item => item.nombre || 'Usuario');
        const values = data.map(item => item.totalReservas || 0);

        crearGraficoBarras('usuariosMasActivosChart', 'Usuarios Más Activos', labels, values);
    })
    .catch(error => {
        console.error('Error cargando usuarios más activos:', error);
        // Mostrar mensaje de error en lugar de gráfico vacío
        const chartContainer = document.getElementById('usuariosMasActivosChart');
        if (chartContainer) {
            const parent = chartContainer.parentElement;
            if (parent) {
                parent.innerHTML = '<p class="text-center text-danger">Error al cargar datos de usuarios más activos: ' + error.message + '</p>';
            }
        }
    });
}

function cargarReservasPorMes() {
    const year = document.getElementById('yearSelector').value;

    fetch(`http://localhost:4000/api/reportes/reservas-por-mes?year=${year}`, {
        headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('token'),
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        const labels = data.map(item => `Mes ${item.mes}`);
        const values = data.map(item => item.cantidad || 0);

        crearGraficoLineas('reservasPorMesChart', `Reservas por Mes - ${year}`, labels, values);
    })
    .catch(error => {
        console.error('Error cargando reservas por mes:', error);
    });
}

function crearGraficoBarras(canvasId, titulo, labels, values) {
    const ctx = document.getElementById(canvasId).getContext('2d');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: titulo,
                data: values,
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function crearGraficoLineas(canvasId, titulo, labels, values) {
    const ctx = document.getElementById(canvasId).getContext('2d');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: titulo,
                data: values,
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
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