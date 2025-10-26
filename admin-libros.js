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

    // Cargar libros
    cargarLibros();

    // Buscar libros
    const btnBuscar = document.getElementById('btnBuscar');
    btnBuscar.addEventListener('click', function() {
        cargarLibros();
    });

    // Guardar libro
    const btnGuardar = document.getElementById('btnGuardar');
    btnGuardar.addEventListener('click', function() {
        guardarLibro();
    });

    function cargarLibros() {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        const buscar = document.getElementById('buscarLibro').value;
        const filtroTipo = document.getElementById('filtroTipo').value;

        let url = "http://localhost:4000/api/libro?";
        if (buscar) url += "nombre=" + buscar + "&";
        if (filtroTipo) url += "tipo_material=" + filtroTipo;

        fetch(url, { headers: myHeaders })
            .then(response => response.json())
            .then(data => {
                mostrarLibros(data);
            })
            .catch(error => console.error('Error cargando libros:', error));
    }

    function mostrarLibros(libros) {
        const cuerpoTabla = document.getElementById('cuerpoTabla');
        cuerpoTabla.innerHTML = '';

        libros.forEach(libro => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${libro.id}</td>
                <td>${libro.titulo}</td>
                <td>${libro.autor}</td>
                <td>${libro.genero}</td>
                <td>${libro.tipoMaterial}</td>
                <td>${libro.editorial}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-2" onclick="editarLibro(${libro.id})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarLibro(${libro.id})">Eliminar</button>
                </td>
            `;
            cuerpoTabla.appendChild(fila);
        });
    }

    function guardarLibro() {
        const libroId = document.getElementById('libroId').value;
        const titulo = document.getElementById('titulo').value;
        const autor = document.getElementById('autor').value;
        const genero = document.getElementById('genero').value;
        const tipo_material = document.getElementById('tipo_material').value;
        const editorial = document.getElementById('editorial').value;
        const ano_public = document.getElementById('ano_public').value;
        const isbn = document.getElementById('isbn').value;
        const categoria = document.getElementById('categoria').value;
        const resumen = document.getElementById('resumen').value;

        const libro = {
            titulo,
            autor,
            genero,
            tipoMaterial: tipo_material,
            editorial,
            ano_public: parseInt(ano_public),
            isbn,
            categoria,
            resumen
        };

        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");
        myHeaders.append("Authorization", "Bearer " + token);

        const method = libroId ? 'PUT' : 'POST';
        const url = libroId ? `http://localhost:4000/api/libro/${libroId}` : "http://localhost:4000/api/libro";

        fetch(url, {
            method,
            headers: myHeaders,
            body: JSON.stringify(libro)
        })
        .then(response => response.json())
        .then(data => {
            alert(libroId ? 'Libro actualizado' : 'Libro agregado');
            document.getElementById('formLibro').reset();
            document.getElementById('libroId').value = '';
            cargarLibros();
            const modal = bootstrap.Modal.getInstance(document.getElementById('modalLibro'));
            modal.hide();
        })
        .catch(error => {
            console.error('Error guardando libro:', error);
            alert('Error al guardar el libro');
        });
    }

    window.editarLibro = function(id) {
        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + token);

        fetch(`http://localhost:4000/api/libro/${id}`, { headers: myHeaders })
            .then(response => response.json())
            .then(libro => {
                document.getElementById('libroId').value = libro.id;
                document.getElementById('titulo').value = libro.titulo;
                document.getElementById('autor').value = libro.autor;
                document.getElementById('genero').value = libro.genero;
                document.getElementById('tipo_material').value = libro.tipoMaterial;
                document.getElementById('editorial').value = libro.editorial;
                document.getElementById('ano_public').value = libro.ano_public;
                document.getElementById('isbn').value = libro.isbn;
                document.getElementById('categoria').value = libro.categoria;
                document.getElementById('resumen').value = libro.resumen;

                document.getElementById('modalTitle').textContent = 'Editar Libro';
                const modal = new bootstrap.Modal(document.getElementById('modalLibro'));
                modal.show();
            })
            .catch(error => console.error('Error cargando libro:', error));
    };

    window.eliminarLibro = function(id) {
        if (confirm('¿Está seguro de eliminar este libro?')) {
            const myHeaders = new Headers();
            myHeaders.append("Authorization", "Bearer " + token);

            fetch(`http://localhost:4000/api/libro/${id}`, {
                method: 'DELETE',
                headers: myHeaders
            })
            .then(response => {
                if (response.ok) {
                    alert('Libro eliminado');
                    cargarLibros();
                } else {
                    alert('Error al eliminar el libro');
                }
            })
            .catch(error => {
                console.error('Error eliminando libro:', error);
                alert('Error al eliminar el libro');
            });
        }
    };
});