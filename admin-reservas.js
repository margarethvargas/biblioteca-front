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

    // Cargar reservas
    cargarReservas();

    // Buscar reservas
    const btnBuscar = document.getElementById('btnBuscar');
    btnBuscar.addEventListener('click', function() {
        cargarReservas();
    });

    function cargarReservas() {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        const filtroEstado = document.getElementById('filtroEstado').value;
        const buscarUsuario = document.getElementById('buscarUsuario').value;

        let url = "http://localhost:4000/api/reserva?";
        if (filtroEstado) url += "estado=" + filtroEstado + "&";
        if (buscarUsuario) url += "usuario=" + buscarUsuario;

        fetch(url, { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                mostrarReservas(data);
            })
            .catch(error => console.error('Error cargando reservas:', error));
    }

    function mostrarReservas(reservas) {
        const cuerpoTabla = document.getElementById('cuerpoTabla');
        cuerpoTabla.innerHTML = '';

        reservas.forEach(reserva => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${reserva.id}</td>
                <td>${reserva.libro ? reserva.libro.titulo : 'N/A'}</td>
                <td>${reserva.usuario ? reserva.usuario.nombre + ' ' + reserva.usuario.apellido : 'N/A'}</td>
                <td>${reserva.fch_solicitud}</td>
                <td>${reserva.fch_inicio}</td>
                <td>${reserva.fch_fin}</td>
                <td><span class="badge bg-${getBadgeColor(reserva.estado_reserva)}">${reserva.estado_reserva}</span></td>
                <td>
                    <button class="btn btn-sm btn-info me-2" onclick="verDetalles(${reserva.id})">Ver</button>
                    ${getActionButtons(reserva)}
                </td>
            `;
            cuerpoTabla.appendChild(fila);
        });
    }

    function getBadgeColor(estado) {
        switch (estado) {
            case 'PENDIENTE': return 'warning';
            case 'APROBADO': return 'success';
            case 'RECHAZADO': return 'danger';
            case 'RESERVADO': return 'primary';
            case 'ENTREGADO': return 'info';
            case 'DEVUELTO': return 'secondary';
            default: return 'light';
        }
    }

    function getActionButtons(reserva) {
        let buttons = '';

        // Botones de progreso de estado (flujo normal)
        if (reserva.estado_reserva === 'PENDIENTE') {
            buttons += `<button class="btn btn-sm btn-success me-1" onclick="aprobarReserva(${reserva.id})">Aprobar</button>`;
            buttons += `<button class="btn btn-sm btn-danger me-1" onclick="rechazarReserva(${reserva.id})">Rechazar</button>`;
        } else if (reserva.estado_reserva === 'APROBADO') {
            buttons += `<button class="btn btn-sm btn-primary me-1" onclick="marcarEntregado(${reserva.id})">Entregar</button>`;
        } else if (reserva.estado_reserva === 'ENTREGADO') {
            buttons += `<button class="btn btn-sm btn-secondary me-1" onclick="marcarDevuelto(${reserva.id})">Devolver</button>`;
        }

        // Botón de cancelar (disponible en cualquier estado)
        buttons += `<button class="btn btn-sm btn-outline-danger ms-2" onclick="cancelarReservaAdmin(${reserva.id})" title="Cancelar reserva">
            <i class="fas fa-times"></i> Cancelar
        </button>`;

        return buttons;
    }

    window.verDetalles = function(id) {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        fetch(`http://localhost:4000/api/reserva/${id}`, { headers: myHeaders })
            .then(response => response.json())
            .then(reserva => {
                const detalles = document.getElementById('detallesReserva');
                detalles.innerHTML = `
                    <div class="row">
                        <div class="col-md-6">
                            <h6>Información del Libro</h6>
                            <p><strong>Título:</strong> ${reserva.libro.titulo}</p>
                            <p><strong>Autor:</strong> ${reserva.libro.autor}</p>
                            <p><strong>Género:</strong> ${reserva.libro.genero}</p>
                            <p><strong>Editorial:</strong> ${reserva.libro.editorial}</p>
                        </div>
                        <div class="col-md-6">
                            <h6>Información del Usuario</h6>
                            <p><strong>Nombre:</strong> ${reserva.usuario.nombre} ${reserva.usuario.apellido}</p>
                            <p><strong>Email:</strong> ${reserva.usuario.email}</p>
                            <p><strong>DNI:</strong> ${reserva.usuario.dni}</p>
                            <p><strong>Teléfono:</strong> ${reserva.usuario.telefono}</p>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-12">
                            <h6>Fechas de Reserva</h6>
                            <p><strong>Solicitud:</strong> ${reserva.fch_solicitud}</p>
                            <p><strong>Inicio:</strong> ${reserva.fch_inicio}</p>
                            <p><strong>Fin:</strong> ${reserva.fch_fin}</p>
                            <p><strong>Recojo:</strong> ${reserva.fch_recojo || 'No definido'}</p>
                        </div>
                    </div>
                `;

                const acciones = document.getElementById('accionesReserva');
                acciones.innerHTML = getActionButtons(reserva);

                const modal = new bootstrap.Modal(document.getElementById('modalReserva'));
                modal.show();
            })
            .catch(error => console.error('Error cargando detalles:', error));
    };

    window.aprobarReserva = function(id) {
        cambiarEstadoReserva(id, 'APROBADO');
    };

    window.rechazarReserva = function(id) {
        cambiarEstadoReserva(id, 'RECHAZADO');
    };

    window.marcarEntregado = function(id) {
        cambiarEstadoReserva(id, 'ENTREGADO');
    };

    window.marcarDevuelto = function(id) {
        cambiarEstadoReserva(id, 'DEVUELTO');
    };

    window.cancelarReservaAdmin = function(id) {
        if (confirm('¿Está seguro de que desea cancelar esta reserva? Esta acción no se puede deshacer.')) {
            const myHeaders = new Headers();
            myHeaders.append("Content-Type", "application/json");
            myHeaders.append("Authorization", "Bearer " + token);

            fetch(`http://localhost:4000/api/reserva/${id}`, {
                method: 'DELETE',
                headers: myHeaders
            })
            .then(response => {
                if (response.ok) {
                    alert('Reserva cancelada exitosamente');
                    cargarReservas();
                    const modal = bootstrap.Modal.getInstance(document.getElementById('modalReserva'));
                    if (modal) modal.hide();
                } else {
                    alert('Error al cancelar la reserva');
                }
            })
            .catch(error => {
                console.error('Error cancelando reserva:', error);
                alert('Error al cancelar la reserva');
            });
        }
    };

    function cambiarEstadoReserva(id, nuevoEstado) {
        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");
        myHeaders.append("Authorization", "Bearer " + token);

        fetch(`http://localhost:4000/api/reserva/${id}/estado`, {
            method: 'PUT',
            headers: myHeaders,
            body: JSON.stringify({ estado_reserva: nuevoEstado })
        })
        .then(response => {
            if (response.ok) {
                alert(`Reserva ${nuevoEstado.toLowerCase()} exitosamente`);
                cargarReservas();
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalReserva'));
                if (modal) modal.hide();
            } else {
                alert('Error al cambiar el estado de la reserva');
            }
        })
        .catch(error => {
            console.error('Error cambiando estado:', error);
            alert('Error al cambiar el estado de la reserva');
        });
    }
});