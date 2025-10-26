document.addEventListener('DOMContentLoaded', function() {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Inicie Sesión como Administrador');
        window.location.href = 'login.html';
        return;
    }

    const jwt = parseJwt(token);
    if (jwt.role !== 'BIBLIOTECARIO') {
        alert('Acceso denegado');
        window.location.href = 'login.html';
        return;
    }

    // Logout
    const btnLogout = document.getElementById('btnLogout');
    btnLogout.addEventListener('click', function() {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });

    // Cargar estadísticas
    cargarEstadisticas();

    function cargarEstadisticas() {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        // Total libros
        fetch("http://localhost:4000/api/libro", { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                const element = document.getElementById('totalLibros');
                if (element) element.textContent = data.length;
            })
            .catch(error => console.error('Error cargando libros:', error));

        // Reservas pendientes
        fetch("http://localhost:4000/api/reserva", { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                const pendientes = data.filter(r => r.estado_reserva === 'PENDIENTE').length;
                const element = document.getElementById('reservasPendientes');
                if (element) element.textContent = pendientes;
            })
            .catch(error => console.error('Error cargando reservas:', error));

        // Total usuarios
        fetch("http://localhost:4000/api/usuario", { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                const element = document.getElementById('totalUsuarios');
                if (element) element.textContent = data.length;
            })
            .catch(error => console.error('Error cargando usuarios:', error));

        // Préstamos vencidos (usando el nuevo endpoint)
        fetch("http://localhost:4000/api/prestamo/vencidos", { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                const sancionesElement = document.getElementById('sancionesActivas');
                if (sancionesElement) {
                    sancionesElement.textContent = data.length;
                }
            })
            .catch(error => {
                console.error('Error cargando préstamos vencidos:', error);
                const sancionesElement = document.getElementById('sancionesActivas');
                if (sancionesElement) {
                    sancionesElement.textContent = '0';
                }
            });
    }

    // Cargar reservas recientes
    fetch("http://localhost:4000/api/reserva", {
        headers: { "Authorization": "Bearer " + token }
    })
    .then(response => response.json())
    .then(data => {
        const recientes = data.slice(0, 5); // Últimas 5
        const container = document.getElementById('reservasRecientes');
        container.innerHTML = '';
        recientes.forEach(reserva => {
            const item = document.createElement('a');
            item.className = 'list-group-item list-group-item-action';
            item.innerHTML = `
                <div class="d-flex w-100 justify-content-between">
                    <h5 class="mb-1">${reserva.libro ? reserva.libro.titulo : 'Título no disponible'}</h5>
                    <small>${reserva.fch_solicitud}</small>
                </div>
                <p class="mb-1">${reserva.usuario ? (reserva.usuario.nombre + ' ' + reserva.usuario.apellido) : 'Usuario no disponible'}</p>
                <small>Estado: ${reserva.estado_reserva}</small>
            `;
            container.appendChild(item);
        });
    })
    .catch(error => console.error('Error cargando reservas recientes:', error));

    // Libros más prestados (usando el nuevo endpoint de reportes)
    fetch("http://localhost:4000/api/reportes/libros-mas-prestados?limite=5", {
        headers: { "Authorization": "Bearer " + token }
    })
    .then(response => response.json())
    .then(data => {
        const container = document.getElementById('librosPopulares');
        container.innerHTML = '';
        data.forEach(libro => {
            const item = document.createElement('a');
            item.className = 'list-group-item list-group-item-action';
            item.innerHTML = `
                <div class="d-flex w-100 justify-content-between">
                    <h5 class="mb-1">${libro.titulo || 'Título no disponible'}</h5>
                    <small>${libro.cantidadReservas || 0} préstamos</small>
                </div>
            `;
            container.appendChild(item);
        });
    })
    .catch(error => {
        console.error('Error cargando libros más prestados:', error);
        // Fallback: mostrar mensaje de error
        const container = document.getElementById('librosPopulares');
        container.innerHTML = '<li class="list-group-item">Error al cargar datos</li>';
    });
});