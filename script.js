const canvas = document.getElementById('mazeCanvas');
const ctx = canvas.getContext('2d');

const cellSize = 30;
const cols = 10; // lichá čísla = hezčí maze
const rows = 10;

canvas.width = cols * cellSize;
canvas.height = rows * cellSize;


function handleButton(directionKey) {
    movePlayerByKey(directionKey);
}

// ovládání myší / dotykem
document.getElementById('btn-up').addEventListener('click', () => handleButton('ArrowUp'));
document.getElementById('btn-down').addEventListener('click', () => handleButton('ArrowDown'));
document.getElementById('btn-left').addEventListener('click', () => handleButton('ArrowLeft'));
document.getElementById('btn-right').addEventListener('click', () => handleButton('ArrowRight'));

document.getElementById('btn-up').addEventListener('touchstart', (e) => { e.preventDefault(); handleButton('ArrowUp'); });
document.getElementById('btn-down').addEventListener('touchstart', (e) => { e.preventDefault(); handleButton('ArrowDown'); });
document.getElementById('btn-left').addEventListener('touchstart', (e) => { e.preventDefault(); handleButton('ArrowLeft'); });
document.getElementById('btn-right').addEventListener('touchstart', (e) => { e.preventDefault(); handleButton('ArrowRight'); });



// buňka v perfect maze
class Cell {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.visited = false;
        this.walls = { top: true, right: true, bottom: true, left: true };
    }
}

const grid = [];
for (let y = 0; y < rows; y++) {
    const row = [];
    for (let x = 0; x < cols; x++) {
        row.push(new Cell(x, y));
    }
    grid.push(row);
}

// DFS generátor – perfect maze (jedna cesta mezi každými dvěma body)
function generateMaze(startX = 0, startY = 0) {
    const stack = [];
    const start = grid[startY][startX];
    start.visited = true;
    stack.push(start);

    while (stack.length > 0) {
        const current = stack[stack.length - 1];

        // najdi neprozkoumané sousedy
        const neighbors = [];
        const { x, y } = current;

        if (y > 0 && !grid[y - 1][x].visited) neighbors.push({ dir: 'top', cell: grid[y - 1][x] });
        if (y < rows - 1 && !grid[y + 1][x].visited) neighbors.push({ dir: 'bottom', cell: grid[y + 1][x] });
        if (x > 0 && !grid[y][x - 1].visited) neighbors.push({ dir: 'left', cell: grid[y][x - 1] });
        if (x < cols - 1 && !grid[y][x + 1].visited) neighbors.push({ dir: 'right', cell: grid[y][x + 1] });

        if (neighbors.length > 0) {
            // náhodný soused
            const { dir, cell: next } = neighbors[Math.floor(Math.random() * neighbors.length)];
            // proraz stěnu mezi current a next
            current.walls[dir] = false;
            if (dir === 'top') next.walls.bottom = false;
            if (dir === 'bottom') next.walls.top = false;
            if (dir === 'left') next.walls.right = false;
            if (dir === 'right') next.walls.left = false;

            next.visited = true;
            stack.push(next);
        } else {
            stack.pop(); // backtrack
        }
    }
}

// pozice hráče a cíle
let player = { x: 0, y: 0 };
const goal = { x: cols - 1, y: rows - 1 };
let trail = [];

function drawMaze() {
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#2d5016';
    ctx.lineWidth = 2;

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const cell = grid[y][x];
            const px = x * cellSize;
            const py = y * cellSize;

            ctx.beginPath();
            if (cell.walls.top) {
                ctx.moveTo(px, py);
                ctx.lineTo(px + cellSize, py);
            }
            if (cell.walls.right) {
                ctx.moveTo(px + cellSize, py);
                ctx.lineTo(px + cellSize, py + cellSize);
            }
            if (cell.walls.bottom) {
                ctx.moveTo(px + cellSize, py + cellSize);
                ctx.lineTo(px, py + cellSize);
            }
            if (cell.walls.left) {
                ctx.moveTo(px, py + cellSize);
                ctx.lineTo(px, py);
            }
            ctx.stroke();
        }
    }
}

function drawGoal() {
    const gx = goal.x * cellSize + cellSize / 2;
    const gy = goal.y * cellSize + cellSize / 2;
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🍑', gx, gy);
}

function drawPlayer() {
    const px = player.x * cellSize + cellSize / 2;
    const py = player.y * cellSize + cellSize / 2;
    ctx.font = `${cellSize - 4}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🍆', px, py);
}

function drawTrail() {
    if (trail.length < 2) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    trail.forEach((pos, i) => {
        const tx = pos.x * cellSize + cellSize / 2;
        const ty = pos.y * cellSize + cellSize / 2;
        if (i === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
    });
    ctx.stroke();
}

function draw() {
    drawMaze();
    drawTrail();
    drawGoal();
    drawPlayer();
}

function canMove(nx, ny) {
    if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) return false;

    const from = grid[player.y][player.x];
    const to = grid[ny][nx];

    // urči směr podle rozdílu souřadnic a koukni na stěny
    if (nx === player.x && ny === player.y - 1) {
        return !from.walls.top && !to.walls.bottom;
    }
    if (nx === player.x && ny === player.y + 1) {
        return !from.walls.bottom && !to.walls.top;
    }
    if (nx === player.x - 1 && ny === player.y) {
        return !from.walls.left && !to.walls.right;
    }
    if (nx === player.x + 1 && ny === player.y) {
        return !from.walls.right && !to.walls.left;
    }
    return false;
}

function movePlayerByKey(key) {
    let nx = player.x;
    let ny = player.y;

    // WASD + šipky
    switch (key) {
        case 'w':
        case 'ArrowUp':
            ny--;
            break;
        case 's':
        case 'ArrowDown':
            ny++;
            break;
        case 'a':
        case 'ArrowLeft':
            nx--;
            break;
        case 'd':
        case 'ArrowRight':
            nx++;
            break;
        default:
            return;
    }

    if (!canMove(nx, ny)) return;

    trail.push({ x: player.x, y: player.y });
    player.x = nx;
    player.y = ny;
    draw();

    // konec – hvězda
    if (player.x === goal.x && player.y === goal.y) {
        setTimeout(() => {
            window.location.href = 'https://google.com'; // změň URL
        }, 800);
    }
}

// generuj perfect maze + spusť
generateMaze(0, 0);
trail.push({ x: player.x, y: player.y });
draw();

// ovládání
document.addEventListener('keydown', (e) => {
    movePlayerByKey(e.key);
});