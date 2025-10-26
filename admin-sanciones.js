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

    // Cargar sanciones y usuarios
    cargarSanciones();
    cargarUsuarios();

    // Buscar sanciones
    const btnBuscar = document.getElementById('btnBuscar');
    btnBuscar.addEventListener('click', function() {
        cargarSanciones();
    });

    // Guardar sanción
    const btnGuardar = document.getElementById('btnGuardar');
    btnGuardar.addEventListener('click', function() {
        guardarSancion();
    });

    function cargarSanciones() {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        const buscar = document.getElementById('buscarSancion').value;
        const filtroEstado = document.getElementById('filtroEstado').value;

        let url = "http://localhost:4000/api/sancion?";
        if (buscar) url += "usuario=" + buscar + "&";
        if (filtroEstado) url += "estado=" + filtroEstado;

        fetch(url, { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                mostrarSanciones(data);
            })
            .catch(error => {
                console.error('Error cargando sanciones:', error);
                // Si no existe el endpoint, mostrar tabla vacía
                mostrarSanciones([]);
            });
    }

    function mostrarSanciones(sanciones) {
        const cuerpoTabla = document.getElementById('cuerpoTabla');
        cuerpoTabla.innerHTML = '';

        if (sanciones.length === 0) {
            cuerpoTabla.innerHTML = '<tr><td colspan="8" class="text-center">No hay sanciones registradas</td></tr>';
            return;
        }

        sanciones.forEach(sancion => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${sancion.id || 'N/A'}</td>
                <td>${sancion.usuario ? sancion.usuario.nombre + ' ' + sancion.usuario.apellido : 'N/A'}</td>
                <td>${sancion.motivo || 'N/A'}</td>
                <td>S/ ${sancion.monto || '0.00'}</td>
                <td>${sancion.fechaInicio || 'N/A'}</td>
                <td>${sancion.fechaFin || 'N/A'}</td>
                <td><span class="badge bg-${getBadgeColor(sancion.estado)}">${sancion.estado || 'N/A'}</span></td>
                <td>
                    <button class="btn btn-sm btn-warning me-2" onclick="editarSancion(${sancion.id})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarSancion(${sancion.id})">Eliminar</button>
                </td>
            `;
            cuerpoTabla.appendChild(fila);
        });
    }

    function getBadgeColor(estado) {
        switch (estado) {
            case 'ACTIVA': return 'danger';
            case 'PAGADA': return 'success';
            case 'CANCELADA': return 'secondary';
            default: return 'light';
        }
    }

    function cargarUsuarios() {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        fetch("http://localhost:4000/api/usuario", { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                const selectUsuario = document.getElementById('usuarioId');
                selectUsuario.innerHTML = '<option value="">Seleccionar usuario</option>';
                data.forEach(usuario => {
                    const option = document.createElement('option');
                    option.value = usuario.id;
                    option.textContent = `${usuario.nombre} ${usuario.apellido} (${usuario.email})`;
                    selectUsuario.appendChild(option);
                });
            })
            .catch(error => console.error('Error cargando usuarios:', error));
    }

    function guardarSancion() {
        const sancionId = document.getElementById('sancionId').value;
        const usuarioId = document.getElementById('usuarioId').value;
        const motivo = document.getElementById('motivo').value;
        const monto = document.getElementById('monto').value;
        const fechaInicio = document.getElementById('fechaInicio').value;
        const fechaFin = document.getElementById('fechaFin').value;
        const estado = document.getElementById('estado').value;
        const descripcion = document.getElementById('descripcion').value;

        const sancion = {
            usuario: { id: parseInt(usuarioId) },
            motivo,
            monto: parseFloat(monto),
            fechaInicio,
            fechaFin,
            estado,
            descripcion
        };

        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");
        myHeaders.append("Authorization", "Bearer " + token);

        const method = sancionId ? 'PUT' : 'POST';
        const url = sancionId ? `http://localhost:4000/api/sancion/${sancionId}` : "http://localhost:4000/api/sancion";

        fetch(url, {
            method,
            headers: myHeaders,
            body: JSON.stringify(sancion)
        })
        .then(response => {
            if (response.ok) {
                alert(sancionId ? 'Sanción actualizada' : 'Sanción creada');
                document.getElementById('formSancion').reset();
                document.getElementById('sancionId').value = '';
                cargarSanciones();
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalSancion'));
                modal.hide();
            } else {
                alert('Error al guardar la sanción');
            }
        })
        .catch(error => {
            console.error('Error guardando sanción:', error);
            alert('Error al guardar la sanción');
        });
    }

    window.editarSancion = function(id) {
        // Implementar edición si existe el endpoint
        alert('Funcionalidad de edición no implementada aún');
    };

    window.eliminarSancion = function(id) {
        if (confirm('¿Está seguro de eliminar esta sanción?')) {
            const myHeaders = new Headers();
            myHeaders.append("Authorization", "Bearer " + token);

            fetch(`http://localhost:4000/api/sancion/${id}`, {
                method: 'DELETE',
                headers: myHeaders
            })
            .then(response => {
                if (response.ok) {
                    alert('Sanción eliminada');
                    cargarSanciones();
                } else {
                    alert('Error al eliminar la sanción');
                }
            })
            .catch(error => {
                console.error('Error eliminando sanción:', error);
                alert('Error al eliminar la sanción');
            });
        }
    };
});