document.addEventListener('DOMContentLoaded', function() {

    // Login
    const profileButton = document.getElementById('btnLogin');
    profileButton.addEventListener('click', function() {

        const inputUser = document.getElementById('inputUser');
        const inputPassword = document.getElementById('inputPassword');

        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");

        const raw = JSON.stringify({
            "email": inputUser.value,
            "password": inputPassword.value
        });

        const requestOptions = {
            method: "POST",
            headers: myHeaders,
            body: raw,
            redirect: "follow"
        };

        fetch("http://localhost:4000/api/authenticate", requestOptions)
            .then((response) => response.text())
            .then((result) => {
                const data = JSON.parse(result);
                localStorage.setItem('token', data.token);

                // Obtener información del usuario para determinar el rol
                const jwt = parseJwt(data.token);
                const userId = jwt.userId;

                const userHeaders = new Headers();
                userHeaders.append("Authorization", "Bearer " + data.token);

                return fetch(`http://localhost:4000/api/usuario/${userId}`, {
                    headers: userHeaders
                });
            })
            .then((response) => {
                if (!response.ok) {
                    // Si no puede obtener datos del usuario, asumir rol de lector
                    console.warn('No se pudo obtener datos del usuario, asumiendo rol LECTOR');
                    // Mostrar menú de lector por defecto
                    document.getElementById('lectorMenu').style.display = 'block';
                    document.getElementById('lectorMenuReservas').style.display = 'block';
                    document.getElementById('adminMenuDashboard').style.display = 'none';
                    document.getElementById('adminMenuLibros').style.display = 'none';
                    document.getElementById('adminMenuReservas').style.display = 'none';
                    document.getElementById('adminMenuUsuarios').style.display = 'none';
                    document.getElementById('adminMenuSanciones').style.display = 'none';
                    window.location.href = 'busqueda.html';
                    return;
                }
                return response.json();
            })
            .then((userData) => {
                // Mostrar menú según rol del usuario
                if (userData && userData.role === 'BIBLIOTECARIO') {
                    // Mostrar menú de administrador
                    document.getElementById('adminMenuDashboard').style.display = 'block';
                    document.getElementById('adminMenuLibros').style.display = 'block';
                    document.getElementById('adminMenuReservas').style.display = 'block';
                    document.getElementById('adminMenuUsuarios').style.display = 'block';
                    document.getElementById('adminMenuSanciones').style.display = 'block';
                    // Ocultar menú de lector
                    document.getElementById('lectorMenu').style.display = 'none';
                    document.getElementById('lectorMenuReservas').style.display = 'none';

                    // Redirigir al dashboard admin
                    window.location.href = 'admin-dashboard.html';
                } else {
                    // Mostrar menú de lector
                    document.getElementById('lectorMenu').style.display = 'block';
                    document.getElementById('lectorMenuReservas').style.display = 'block';
                    // Ocultar menú de admin
                    document.getElementById('adminMenuDashboard').style.display = 'none';
                    document.getElementById('adminMenuLibros').style.display = 'none';
                    document.getElementById('adminMenuReservas').style.display = 'none';
                    document.getElementById('adminMenuUsuarios').style.display = 'none';
                    document.getElementById('adminMenuSanciones').style.display = 'none';

                    // Redirigir a búsqueda
                    window.location.href = 'busqueda.html';
                }
            })
            .catch((error) => {
                console.error(error);
                alert('Usuario incorrecto');
                localStorage.setItem('token', '');
                window.location.href = 'login.html';
            });

        /*
        // Código original comentado - descomentar cuando se arregle el backend
        fetch("http://localhost:4000/api/authenticate", requestOptions)
            .then((response) => {
                console.log('Status response:', response.status);
                if (!response.ok) {
                    throw new Error('Usuario incorrecto - Status: ' + response.status);
                }
                return response.text();
            })
            .then((result) => {
                console.log('Resultado autenticación:', result);
                const data = JSON.parse(result);
                localStorage.setItem('token', data.token);

                // Obtener información del usuario para determinar el rol
                const jwt = parseJwt(data.token);
                console.log('JWT decodificado:', jwt);
                const userId = jwt.userId;

                const userHeaders = new Headers();
                userHeaders.append("Authorization", "Bearer " + data.token);

                console.log('Intentando obtener datos del usuario...');
                return fetch(`http://localhost:4000/api/usuario/${userId}`, {
                    headers: userHeaders
                });
            })
            .then((response) => {
                console.log('Status usuario response:', response.status);
                if (!response.ok) {
                    // Si no puede obtener datos del usuario, asumir rol de lector
                    console.warn('No se pudo obtener datos del usuario, asumiendo rol LECTOR');
                    window.location.href = 'busqueda.html';
                    return;
                }
                return response.json();
            })
            .then((userData) => {
                console.log('Datos del usuario:', userData);
                if (userData && userData.role === 'BIBLIOTECARIO') {
                    console.log('Redirigiendo a admin-dashboard.html');
                    window.location.href = 'admin-dashboard.html';
                } else {
                    console.log('Redirigiendo a busqueda.html');
                    window.location.href = 'busqueda.html';
                }
            })
            .catch((error) => {
                console.error('Error en login:', error);
                alert('Usuario incorrecto');
                localStorage.setItem('token', '');
                window.location.href = 'login.html';
            });
        */
    });

});
