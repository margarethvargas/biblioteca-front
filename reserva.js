document.addEventListener('DOMContentLoaded', function() {
    const token = localStorage.getItem('token')
    if(!token) {
        alert('Inicie Sesion')
        window.location.href = 'login.html'
        return;
    }
    const idLibro = localStorage.getItem('idLibro')
    if(!idLibro) {
        alert('Seleccion un libro')
        window.location.href = 'busqueda.html'
        return;
    }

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

    let libro = null;
    fetch("http://localhost:4000/api/libro/" + idLibro, requestOptions)
    .then((response) => response.text())
    .then((result) => {
        console.log(result)
        contenido(JSON.parse(result));
    })
    .catch((error) => console.error(error));

    function contenido (libro) {

        const contenidoLibro = document.getElementById('reserva');
        contenidoLibro.innerHTML = `
            <div class="col-8 book-details">
                    <img src="images/book.jpg" alt="libros" class="imagen-libro">
                    <div class="book-info">
                        <h3>${libro.titulo}</h3>
                        <p>${libro.genero}</p>
                        <p>${libro.autor}</p>
                        <h4>Detalles</h4>
                        <p>Autor: ${libro.autor}</p>
                        <p>Editorial: ${libro.editorial}</p>
                        <p>Tema: ${libro.genero}</p>
                        <p>Año: ${libro.ano_public}</p>
                        <p>Idioma: Español</p>
                        <p>Nº páginas: 90</p>
                        <p>ISBN13: ${libro.isbn}</p>
                        <p>Categorías: ${libro.categoria || ''}</p>
                    </div>
                    
                    <div class="buttons" style="display: flex;align-content: stretch;flex-direction: row;justify-content: space-evenly; margin-top: 20px;">
                        <button class="btn-cancelar"  id="btnRegresar">Cancelar</button>
                        <button class="btn-confirmar" id="btnReserva">Confirmar</button>
                    </div>
                </div>
                <div class="col-4 form-reserva">
                    <div class="form-group" style="display: none;">
                        <label>Nombre</label>
                        <input type="text"  id="inputNombre"  placeholder="Juan Perez Mayta">
                    </div>
                    <div class="form-group" style="display: none;">
                        <label>Numero de Contacto</label>
                        <input type="text" id="inputNumero" placeholder="900001002">
                    </div>
                    <div class="form-group" style="display: none;">
                        <label>Correo Personal</label>
                        <input type="email" id="inputCorreo" placeholder="juanperez@gmail.com">
                    </div>
                    <div class="form-group" style="display: none;">
                        <label>Fecha de Entrega:</label>
                        <input type="date" id="inputFechaEntrega" disabled>
                    </div>
                    <div class="form-group" style="display: none;">
                        <label>Fecha de Devolucion:</label>
                        <input type="date" id="inputFechaDevolucion" disabled>
                    </div>
                </div>
        `;

        const dateObj = new Date();
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const today = `${year}-${month}-${day}`;

        const futureDateObj = new Date();
        futureDateObj.setDate(dateObj.getDate() + 5);

        const futureYear = futureDateObj.getFullYear();
        const futureMonth = String(futureDateObj.getMonth() + 1).padStart(2, '0');
        const futureDay = String(futureDateObj.getDate()).padStart(2, '0');
        const futureDate = `${futureYear}-${futureMonth}-${futureDay}`;

        document.getElementById('inputFechaEntrega').value = today;
        document.getElementById('inputFechaDevolucion').value = futureDate;

        const btnReserva = document.getElementById('btnReserva');
        const btnRegresar = document.getElementById('btnRegresar');

        btnReserva.addEventListener('click', function() {
    
            const jwt = parseJwt(token)

            const myHeaders = new Headers();
            myHeaders.append("Content-Type", "application/json");
            myHeaders.append("Authorization", "Bearer " + token);

            const inputFechaEntrega = document.getElementById('inputFechaEntrega').value;
            const inputFechaEntregaDate =  new Date(inputFechaEntrega);
            const inputFechaEntregaYear = inputFechaEntregaDate.getUTCFullYear();
            const inputFechaEntregaMonth = String(inputFechaEntregaDate.getUTCMonth() + 1).padStart(2, '0'); // Los meses son de 0 a 11, por eso se suma 1
            const inputFechaEntregaDay = String(inputFechaEntregaDate.getUTCDate()).padStart(2, '0');

            const inputFechaDevolucion = document.getElementById('inputFechaDevolucion').value;
            const inputFechaDevolucionDate =  new Date(inputFechaDevolucion);
            const inputFechaDevolucionYear = inputFechaDevolucionDate.getUTCFullYear();
            const inputFechaDevolucionMonth = String(inputFechaDevolucionDate.getUTCMonth() + 1).padStart(2, '0'); // Los meses son de 0 a 11, por eso se suma 1
            const inputFechaDevolucionDay = String(inputFechaDevolucionDate.getUTCDate()).padStart(2, '0');
            
            const formattedFechaDevolucionDate = `${inputFechaEntregaYear}-${inputFechaEntregaMonth}-${inputFechaEntregaDay}`;
            const formattedFechaEntregaDate = `${inputFechaDevolucionYear}-${inputFechaDevolucionMonth}-${inputFechaDevolucionDay}`;

            const raw = JSON.stringify({
                "fch_solicitud": formattedFechaDevolucionDate,
                "fch_inicio": formattedFechaDevolucionDate,
                "fch_fin": inputFechaDevolucion,
                "fch_recojo": formattedFechaDevolucionDate,
                "estado_reserva": "PENDIENTE",
                "usuario": {
                    "id": jwt.userId
                },
                "libro": {
                    "id": +idLibro
                }
            });

            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: raw,
                redirect: "follow"
            };

            fetch("http://localhost:4000/api/reserva", requestOptions)
                .then((response) => response.text())
                .then((result) => {
                    console.log(result)
                    alert('Libro Reservado!');
                    btnReserva.style.display = 'none'
                    window.location.href = 'reservas.html';

                })
                .catch((error) => console.error(error));
        });

        btnRegresar.addEventListener('click', function() {
            window.history.back();
        });
    }
    

});
