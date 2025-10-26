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
        const contenidoLibro = document.getElementById('contenidoLibro');
        contenidoLibro.innerHTML = `
            <div class="col-4 imgen-det" style="display: flex">
                <img style="width: 200px;" src="images/book.jpg" alt="">
            </div>
            <div class="col-8 text-start">
                <h3>${libro.titulo}</h3>
                <p>${libro.genero}</p>
                <p>${libro.autor}</p>
            </div>
            <div class="col-4 description-detalle my-0">
                <h3>Detalles</h3>
                <p>Autor: ${libro.autor}</p>
                <p>Editorial: ${libro.editorial}</p>
                <p>Tema: ${libro.genero}</p>
                <p>Año: ${libro.ano_public}</p>
                <p>Idioma: Español</p>
                <p>Nº páginas: 90</p>
                <p>ISBN13: ${libro.isbn}</p>
                <p>Categorías:${libro.categoria}</p>
            </div>
            <div class="col-8 text-start">
                <h3>Resumen</h3>
                <p>${libro.resumen}</p>
            </div>
            
            <div class="col-12 text-center mt-4 button-reserva">
                <button class="btn btn-reservar" id="btnReserva">Reserva</button>
                <button class="btn btn-regresar" id="btnRegresar">Regresar</button>
            </div>
        
        `;

        const btnReserva = document.getElementById('btnReserva');
        const btnRegresar = document.getElementById('btnRegresar');

        btnReserva.addEventListener('click', function() {
        
             window.location.href = 'reserva.html'

            // const jwt = parseJwt(token)

            // const myHeaders = new Headers();
            // myHeaders.append("Content-Type", "application/json");
            // myHeaders.append("Authorization", "Bearer " + token);

            // const dateObj =  new Date();
            // const year = dateObj.getUTCFullYear();
            // const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0'); // Los meses son de 0 a 11, por eso se suma 1
            // const day = String(dateObj.getUTCDate()).padStart(2, '0');

            // const formattedDate = `${year}-${month}-${day}`;

            // const raw = JSON.stringify({
            //     "fch_solicitud": formattedDate,
            //     "fch_inicio": formattedDate,
            //     "fch_fin": formattedDate,
            //     "fch_recojo": formattedDate,
            //     "estado_reserva": "RESERVADO",
            //     "usuario": {
            //         "id": jwt.userId
            //     },
            //     "libro": {
            //         "id": +idLibro
            //     }
            // });

            // const requestOptions = {
            //     method: "POST",
            //     headers: myHeaders,
            //     body: raw,
            //     redirect: "follow"
            // };

            // fetch("http://localhost:4000/api/reserva", requestOptions)
            //     .then((response) => response.text())
            //     .then((result) => {
            //         console.log(result)
            //         alert('Libro Reservado!');
            //         btnReserva.style.display = 'none'

            //         const secReservado = document.getElementById('n_resultados');
            //         secReservado.style.display = 'block'
            //     })
            //     .catch((error) => console.error(error));
        });

        btnRegresar.addEventListener('click', function() {
            window.history.back();
        });
    }
    

});
