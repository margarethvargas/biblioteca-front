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

    // Cargar usuarios
    cargarUsuarios();

    // Buscar usuarios
    const btnBuscar = document.getElementById('btnBuscar');
    btnBuscar.addEventListener('click', function() {
        cargarUsuarios();
    });

    // Guardar usuario
    const btnGuardar = document.getElementById('btnGuardar');
    btnGuardar.addEventListener('click', function() {
        guardarUsuario();
    });

    function cargarUsuarios() {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        const buscar = document.getElementById('buscarUsuario').value;
        const filtroRol = document.getElementById('filtroRol').value;

        let url = "http://localhost:4000/api/usuario?";
        if (buscar) url += "nombre=" + buscar + "&";
        if (filtroRol) url += "role=" + filtroRol;

        fetch(url, { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                mostrarUsuarios(data);
            })
            .catch(error => console.error('Error cargando usuarios:', error));
    }

    function mostrarUsuarios(usuarios) {
        const cuerpoTabla = document.getElementById('cuerpoTabla');
        cuerpoTabla.innerHTML = '';

        usuarios.forEach(usuario => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${usuario.id}</td>
                <td>${usuario.nombre}</td>
                <td>${usuario.apellido}</td>
                <td>${usuario.email}</td>
                <td>${usuario.dni}</td>
                <td><span class="badge bg-${usuario.role === 'BIBLIOTECARIO' ? 'primary' : 'secondary'}">${usuario.role}</span></td>
                <td>
                    <button class="btn btn-sm btn-warning me-2" onclick="editarUsuario(${usuario.id})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${usuario.id})">Eliminar</button>
                </td>
            `;
            cuerpoTabla.appendChild(fila);
        });
    }

    function guardarUsuario() {
        const usuarioId = document.getElementById('usuarioId').value;
        const nombre = document.getElementById('nombre').value;
        const apellido = document.getElementById('apellido').value;
        const dni = document.getElementById('dni').value;
        const telefono = document.getElementById('telefono').value;
        const email = document.getElementById('email').value;
        const direccion = document.getElementById('direccion').value;
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;

        const usuario = {
            nombre,
            apellido,
            dni,
            telefono,
            email,
            direccion,
            password,
            role
        };

        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");
        myHeaders.append("Authorization", "Bearer " + token);

        const method = usuarioId ? 'PUT' : 'POST';
        const url = usuarioId ? `http://localhost:4000/api/usuario/${usuarioId}` : "http://localhost:4000/api/register";

        fetch(url, {
            method,
            headers: myHeaders,
            body: JSON.stringify(usuario)
        })
        .then(response => response.json())
        .then(data => {
            alert(usuarioId ? 'Usuario actualizado' : 'Usuario agregado');
            document.getElementById('formUsuario').reset();
            document.getElementById('usuarioId').value = '';
            cargarUsuarios();
            const modal = bootstrap.Modal.getInstance(document.getElementById('modalUsuario'));
            modal.hide();
        })
        .catch(error => {
            console.error('Error guardando usuario:', error);
            alert('Error al guardar el usuario');
        });
    }

    window.editarUsuario = function(id) {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        fetch(`http://localhost:4000/api/usuario/${id}`, { headers: myHeaders })
            .then(response => response.json())
            .then(usuario => {
                document.getElementById('usuarioId').value = usuario.id;
                document.getElementById('nombre').value = usuario.nombre;
                document.getElementById('apellido').value = usuario.apellido;
                document.getElementById('dni').value = usuario.dni;
                document.getElementById('telefono').value = usuario.telefono;
                document.getElementById('email').value = usuario.email;
                document.getElementById('direccion').value = usuario.direccion;
                document.getElementById('password').value = ''; // No mostrar contraseña
                document.getElementById('role').value = usuario.role;

                document.getElementById('modalTitle').textContent = 'Editar Usuario';
                const modal = new bootstrap.Modal(document.getElementById('modalUsuario'));
                modal.show();
            })
            .catch(error => console.error('Error cargando usuario:', error));
    };

    window.eliminarUsuario = function(id) {
        if (confirm('¿Está seguro de eliminar este usuario?')) {
            const myHeaders = new Headers();
            myHeaders.append("Authorization", "Bearer " + token);

            fetch(`http://localhost:4000/api/usuario/${id}`, {
                method: 'DELETE',
                headers: myHeaders
            })
            .then(response => {
                if (response.ok) {
                    alert('Usuario eliminado');
                    cargarUsuarios();
                } else {
                    alert('Error al eliminar el usuario');
                }
            })
            .catch(error => {
                console.error('Error eliminando usuario:', error);
                alert('Error al eliminar el usuario');
            });
        }
    };
});