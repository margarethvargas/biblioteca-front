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
    
    const btnBuscar = document.getElementById('btnBuscar');
    btnBuscar.addEventListener('click', function() {
        
        const inputTipoMaterial = document.getElementById('inputTipoMaterial');
        const inputTitulo = document.getElementById('inputTitulo');

        const myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer " + localStorage.getItem('token'));

        const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
        };

        let url = "http://localhost:4000/api/libro?";
        if(inputTipoMaterial.value != '') {
            url += "tipo_material="+ inputTipoMaterial.value + "&";
        }
        if(inputTitulo.value != '') {
            url += "nombre=" + inputTitulo.value;
        }

        fetch(url, requestOptions)
        .then((response) => response.text())
        .then((result) => {
            console.log(result)
            const libros = JSON.parse(result)
            const inputTipoMaterial = document.getElementById('resultados');
            inputTipoMaterial.innerHTML = '';
            for (let index = 0; index < libros.length; index++) {
                const libro = libros[index];
                inputTipoMaterial.innerHTML += `
                <div class="contenido d-flex align-items-center">
                    <img src="images/book.jpg" alt="libros" class="img-fluid me-3">
                    <article>
                        <h3>${libro.titulo}</h3>
                        <p>${libro.genero}</p>
                        <p>${libro.autor}</p>
                        <p>${libro.editorial}</p>
                    </article>
                    <button class="btn btn-disponible ms-auto" onclick="detalle(${libro.id})">Disponible</a></button>
                </div>
                `;
            }
            inputTipoMaterial.style.display = 'block';
            localStorage.setItem('busquedaTipoMaterial', inputTipoMaterial.value)
            localStorage.setItem('busquedaTitulo', inputTitulo.value)

        })
        .catch((error) => console.error(error));
    });

    const tipoMaterial = localStorage.getItem('titulo') || ''
    const titulo = localStorage.getItem('busquedaTitulo') || ''

    document.getElementById('inputTipoMaterial').value = tipoMaterial;
    document.getElementById('inputTitulo').value = titulo;
    
    btnBuscar.click()
    
});

function detalle(id) {
    localStorage.setItem('idLibro', id);
    window.location.href = 'detalle.html';
}