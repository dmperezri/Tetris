// Configuración inicial del canvas
const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('puntuacion');

// Escala del juego (cada bloque será de 20x20 píxeles)
context.scale(20, 20);

// --- Variables del Juego ---
const ANCHO_TABLERO = 12;
const ALTO_TABLERO = 20;
let tablero = createMatrix(ANCHO_TABLERO, ALTO_TABLERO);
let puntuacion = 0;

let player = {
    pos: {x: 0, y: 0},
    matriz: null,
};

// Colores para las piezas
const colores = [
    null,
    '#FF0D72', // T
    '#0DC2FF', // O
    '#0DFF72', // L
    '#F538FF', // J
    '#FF8E0D', // I
    '#FFE138', // S
    '#3877FF', // Z
];

// --- Funciones Principales del Juego ---

// Crea una matriz vacía (el tablero)
function createMatrix(ancho, alto) {
    const matriz = [];
    while (alto--) {
        matriz.push(new Array(ancho).fill(0));
    }
    return matriz;
}

// Dibuja la matriz (ya sea el tablero o una pieza)
function drawMatrix(matriz, offset) {
    matriz.forEach((fila, y) => {
        fila.forEach((valor, x) => {
            if (valor !== 0) {
                context.fillStyle = colores[valor];
                context.fillRect(x + offset.x,
                                 y + offset.y,
                                 1, 1);
            }
        });
    });
}

// Dibuja todo en el canvas
function draw() {
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    drawMatrix(tablero, {x: 0, y: 0}); // Dibuja el tablero
    drawMatrix(player.matriz, player.pos); // Dibuja la pieza actual
}

// Función de colisión
function collide(tablero, player) {
    const [matriz, pos] = [player.matriz, player.pos];
    for (let y = 0; y < matriz.length; ++y) {
        for (let x = 0; x < matriz[y].length; ++x) {
            if (matriz[y][x] !== 0 &&
               (tablero[y + pos.y] &&
                tablero[y + pos.y][x + pos.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

// "Fija" la pieza al tablero
function merge(tablero, player) {
    player.matriz.forEach((fila, y) => {
        fila.forEach((valor, x) => {
            if (valor !== 0) {
                tablero[y + player.pos.y][x + player.pos.x] = valor;
            }
        });
    });
}

// Reinicia la posición del jugador con una nueva pieza
function playerReset() {
    const piezas = 'TJLOSZI';
    const tipoPieza = piezas[Math.floor(Math.random() * piezas.length)];
    player.matriz = crearPieza(tipoPieza);
    player.pos.y = 0;
    player.pos.x = (ANCHO_TABLERO / 2 | 0) - (player.matriz[0].length / 2 | 0);
    
    // Game Over
    if (collide(tablero, player)) {
        tablero.forEach(fila => fila.fill(0));
        puntuacion = 0;
        actualizarPuntuacion();
        alert('¡Juego Terminado!');
    }
}

// Hace caer la pieza
function playerDrop() {
    player.pos.y++;
    if (collide(tablero, player)) {
        player.pos.y--;
        merge(tablero, player);
        playerReset();
        barridoDeLineas();
    }
    dropCounter = 0;
}

// Mueve al jugador (izquierda o derecha)
function playerMove(dir) {
    player.pos.x += dir;
    if (collide(tablero, player)) {
        player.pos.x -= dir;
    }
}

// Rota la pieza
function playerRotate(dir) {
    const posOriginal = player.pos.x;
    let offset = 1;
    rotate(player.matriz, dir);
    
    // Comprobación de colisión al rotar (evita rotar contra la pared)
    while (collide(tablero, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matriz[0].length) {
            rotate(player.matriz, -dir);
            player.pos.x = posOriginal;
            return;
        }
    }
}

// Gira la matriz (transposición + reverso)
function rotate(matriz, dir) {
    for (let y = 0; y < matriz.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matriz[x][y], matriz[y][x]] = [matriz[y][x], matriz[x][y]];
        }
    }
    if (dir > 0) {
        matriz.forEach(fila => fila.reverse());
    } else {
        matriz.reverse();
    }
}

// Revisa si hay líneas completas y las elimina
function barridoDeLineas() {
    let lineasEliminadas = 0;
    outer: for (let y = tablero.length - 1; y > 0; --y) {
        for (let x = 0; x < tablero[y].length; ++x) {
            if (tablero[y][x] === 0) {
                continue outer; // Si encuentra un 0, la línea no está llena
            }
        }
        
        // Si la línea está llena
        const fila = tablero.splice(y, 1)[0].fill(0);
        tablero.unshift(fila); // Añade una nueva fila vacía arriba
        y++;
        
        lineasEliminadas++;
    }
    
    // Actualizar puntuación
    if (lineasEliminadas > 0) {
        puntuacion += lineasEliminadas * 10 * lineasEliminadas; // Puntuación exponencial
        actualizarPuntuacion();
    }
}

function actualizarPuntuacion() {
    scoreElement.innerText = puntuacion;
}

// --- Definición de las Piezas ---
function crearPieza(tipo) {
    if (tipo === 'T') {
        return [
            [0, 0, 0],
            [1, 1, 1],
            [0, 1, 0],
        ];
    } else if (tipo === 'O') {
        return [
            [2, 2],
            [2, 2],
        ];
    } else if (tipo === 'L') {
        return [
            [0, 3, 0],
            [0, 3, 0],
            [0, 3, 3],
        ];
    } else if (tipo === 'J') {
        return [
            [0, 4, 0],
            [0, 4, 0],
            [4, 4, 0],
        ];
    } else if (tipo === 'I') {
        return [
            [0, 5, 0, 0],
            [0, 5, 0, 0],
            [0, 5, 0, 0],
            [0, 5, 0, 0],
        ];
    } else if (tipo === 'S') {
        return [
            [0, 6, 6],
            [6, 6, 0],
            [0, 0, 0],
        ];
    } else if (tipo === 'Z') {
        return [
            [7, 7, 0],
            [0, 7, 7],
            [0, 0, 0],
        ];
    }
}

// --- Bucle del Juego ---
let dropCounter = 0;
let dropInterval = 1000; // 1 segundo
let lastTime = 0;

function update(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;
    
    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }
    
    draw();
    requestAnimationFrame(update);
}

// --- Controles del Teclado ---
document.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
        playerMove(-1); // Mover izquierda
    } else if (event.key === 'ArrowRight') {
        playerMove(1); // Mover derecha
    } else if (event.key === 'ArrowDown') {
        playerDrop(); // Bajar pieza
    } else if (event.key === 'ArrowUp' || event.key === 'w') {
        playerRotate(1); // Rotar (sentido horario)
    } else if (event.key === 'q') {
        playerRotate(-1); // Rotar (sentido antihorario)
    }
});

// --- Iniciar el Juego ---
playerReset();
actualizarPuntuacion();
update();