document.addEventListener('DOMContentLoaded', function() {
    const profileButton = document.getElementById('profileButton');

    if (profileButton) {
        profileButton.addEventListener('click', function() {
            window.location.href = 'login.html'
        });
    }
});

function parseJwt(token) {
    // Divide el token en sus tres partes
    const base64Url = token.split('.')[1];
    // Reemplaza los caracteres que no son seguros en URLs por sus equivalentes
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    // Decodifica la cadena de Base64Url a texto legible
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    
    // Convierte la cadena JSON a un objeto JavaScript
    return JSON.parse(jsonPayload);
}