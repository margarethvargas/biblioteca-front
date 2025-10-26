document.addEventListener('DOMContentLoaded', function() {
    const token = localStorage.getItem('token')
    if(!token) {
        alert('Inicie Sesion')
        window.location.href = 'login.html'
        return;
    }

    // Event listener para logout
    document.getElementById('btnLogout').addEventListener('click', function() {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    });

    // Verificar rol del usuario y mostrar/ocultar enlace admin
    const jwt = parseJwt(token);
    const userId = jwt.userId;

    const userHeaders = new Headers();
    userHeaders.append("Authorization", "Bearer " + token);

    fetch(`http://localhost:4000/api/usuario/${userId}`, {
        headers: userHeaders
    })
    .then(response => response.json())
    .then(userData => {
        if (userData.role === 'BIBLIOTECARIO') {
            document.getElementById('adminLink').style.display = 'block';
        }
    })
    .catch(error => {
        console.warn('No se pudo verificar rol del usuario:', error);
    });

    const myHeaders = new Headers();
    myHeaders.append("Authorization", "Bearer " + token);

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };

    fetch("http://localhost:4000/api/reserva/lector/" + jwt.userId, requestOptions)
    .then((response) => response.text())
    .then((result) => {
        const secreserva = document.getElementById('secreserva');
        if(JSON.parse(result).length > 0) {
            secreserva.classList.add('oculto');
        } else {
            secreserva.classList.remove('oculto');
        }

        contenido(JSON.parse(result));
    })
    .catch((error) => console.error(error));

    function contenido (reservas) {
        const resultados = document.getElementById('resultados');

        for (let index = 0; index < reservas.length; index++) {
            const reserva = reservas[index];
            resultados.innerHTML += `
            <div class="contenido align-items-center">
                <img src="images/book.jpg" alt="libros" class="img-fluid me-3">
                <article style="width: 250px;">
                    <h3>${reserva.libro.titulo}</h3>
                        <p>${reserva.libro.genero}</p>
                        <p>${reserva.libro.autor}</p>
                    <p>${reserva.libro.editorial}</p>
                </article>
                <article>
                    <h3> Datos de Reserva</h3>
                        <p>Fecha Reserva: ${reserva.fch_solicitud}</p>
                        <p>Fecha Entrega: ${reserva.fch_inicio}</p>
                        <p>Fecha Devolución: ${reserva.fch_fin}</p>
                        <p>Estado: <span class="badge ${getEstadoClass(reserva.estado_reserva)}">${reserva.estado_reserva}</span></p>
                </article>
                <div class="ms-auto">
                    ${reserva.estado_reserva === 'PENDIENTE' || reserva.estado_reserva === 'APROBADA' || reserva.estado_reserva === 'RESERVADO' ?
                        `<button class="btn btn-danger btn-sm" onclick="cancelarReserva(${reserva.id}, '${reserva.libro.titulo}')">
                            Cancelar Reserva
                        </button>` :
                        ''
                    }
                </div>
            </div>
            `;
        }

    }

    // Función para obtener clase CSS según estado
    function getEstadoClass(estado) {
        switch(estado) {
            case 'PENDIENTE': return 'bg-warning';
            case 'APROBADA': return 'bg-success';
            case 'RECHAZADA': return 'bg-danger';
            case 'CANCELADA': return 'bg-secondary';
            default: return 'bg-secondary';
        }
    }

    // Función para cancelar reserva
    window.cancelarReserva = function(reservaId, tituloLibro) {
        if (confirm(`¿Está seguro de que desea cancelar la reserva del libro "${tituloLibro}"?\n\nEsta acción no se puede deshacer.`)) {
            const myHeaders = new Headers();
            myHeaders.append("Authorization", "Bearer " + localStorage.getItem('token'));
            myHeaders.append("Content-Type", "application/json");

            const requestOptions = {
                method: "DELETE",
                headers: myHeaders,
                redirect: "follow"
            };

            fetch(`http://localhost:4000/api/reserva/${reservaId}`, requestOptions)
                .then((response) => {
                    if (response.ok) {
                        mostrarMensajeExito('Reserva cancelada exitosamente');
                        // Recargar la página para actualizar la lista
                        setTimeout(() => {
                            location.reload();
                        }, 1500);
                    } else {
                        throw new Error('Error al cancelar la reserva');
                    }
                })
                .catch((error) => {
                    console.error('Error:', error);
                    mostrarMensajeError('Error al cancelar la reserva');
                });
        }
    };

    // Función para mostrar mensajes de éxito
    function mostrarMensajeExito(mensaje) {
        const toastHtml = `
            <div class="toast align-items-center text-white bg-success border-0" role="alert">
                <div class="d-flex">
                    <div class="toast-body">${mensaje}</div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                </div>
            </div>
        `;
        mostrarToast(toastHtml);
    }

    // Función para mostrar mensajes de error
    function mostrarMensajeError(mensaje) {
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

    // Función para mostrar toast
    function mostrarToast(toastHtml) {
        let toastContainer = document.querySelector('.toast-container');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
            document.body.appendChild(toastContainer);
        }

        toastContainer.insertAdjacentHTML('beforeend', toastHtml);
        const toastElement = toastContainer.lastElementChild;
        const toast = new bootstrap.Toast(toastElement);
        toast.show();

        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }


});
