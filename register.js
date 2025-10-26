document.addEventListener('DOMContentLoaded', function() {

    // Login
    const btnRegistrar = document.getElementById('btnRegistrar');
    btnRegistrar.addEventListener('click', function() {
        


        const inputNombre = document.getElementById('inputNombre');
        const inputApellido = document.getElementById('inputApellido');
        const inputDNI = document.getElementById('inputDNI');
        const inputTelefono = document.getElementById('inputTelefono');
        const inputDireccion = document.getElementById('inputDireccion');
        const inputEmail = document.getElementById('inputEmail');
        const inputContrasena = document.getElementById('inputContrasena');
        const inputContrasena2 = document.getElementById('inputContrasena2');

        if( inputNombre.value == ''
            | inputApellido.value == ''
            | inputDNI.value == ''
            | inputTelefono.value == ''
            | inputDireccion.value == ''
            | inputEmail.value == ''
            | inputContrasena.value == '') {
            alert('Ingrese todos los campos')
            return
        }

        if(inputContrasena.value != inputContrasena2.value) {
            alert('Las contrasenas no son iguales')
            return
        }

        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");

        const raw = JSON.stringify({
            "nombre": inputNombre.value,
            "apellido": inputApellido.value,
            "dni": inputDNI.value,
            "telefono": inputTelefono.value,
            "direccion": inputDireccion.value,
            "email": inputEmail.value,
            "password": inputContrasena.value,
            "role": "LECTOR"
        });

        const requestOptions = {
            method: "POST",
            headers: myHeaders,
            body: raw,
            redirect: "follow"
        };

        fetch("http://localhost:4000/api/register", requestOptions)
            .then((response) => response.text())
            .then((result) => {
                alert('Usuario Registrado')
                localStorage.removeItem('token')
                localStorage.removeItem('idLibro')
                window.location.href = 'login.html'
            })
            .catch((error) => {
                console.error(error)
                alert('Error al registrar usuario')
            });
    });

});
