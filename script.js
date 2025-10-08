document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('maze-canvas');
    const ctx = canvas.getContext('2d');
    const stepsLeftSpan = document.getElementById('steps-left');

    const MAZE_WIDTH = 20;
    const MAZE_HEIGHT = 15;
    const CELL_SIZE = 30;
    canvas.width = MAZE_WIDTH * CELL_SIZE;
    canvas.height = MAZE_HEIGHT * CELL_SIZE;

    const WALL_COLOR = '#333';
    const PATH_COLOR = '#fff';
    const PLAYER_COLOR = '#4285F4';
    const START_COLOR = '#4CAF50';
    const END_COLOR = '#DB4437';

    let maze, player, startPos, endPos, stepsLeft, gameOver;

    function generateMaze(width, height) {
        const grid = Array(height).fill(null).map(() => Array(width).fill(1));
        const stack = [];
        let current = { x: 0, y: 0 };
        grid[current.y][current.x] = 0;
        stack.push(current);

        while (stack.length > 0) {
            current = stack[stack.length - 1];
            const neighbors = [];

            // Check neighbors
            if (current.y > 1 && grid[current.y - 2][current.x] === 1) neighbors.push({ x: 0, y: -2 });
            if (current.y < height - 2 && grid[current.y + 2][current.x] === 1) neighbors.push({ x: 0, y: 2 });
            if (current.x > 1 && grid[current.y][current.x - 2] === 1) neighbors.push({ x: -2, y: 0 });
            if (current.x < width - 2 && grid[current.y][current.x + 2] === 1) neighbors.push({ x: 2, y: 0 });

            if (neighbors.length > 0) {
                const neighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
                const next = { x: current.x + neighbor.x, y: current.y + neighbor.y };
                grid[current.y + neighbor.y / 2][current.x + neighbor.x / 2] = 0;
                grid[next.y][next.x] = 0;
                stack.push(next);
            } else {
                stack.pop();
            }
        }
        return grid;
    }

    function drawMaze() {
        for (let y = 0; y < MAZE_HEIGHT; y++) {
            for (let x = 0; x < MAZE_WIDTH; x++) {
                ctx.fillStyle = maze[y][x] === 1 ? WALL_COLOR : PATH_COLOR;
                ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            }
        }

        // Draw Start and End
        ctx.fillStyle = START_COLOR;
        ctx.fillRect(startPos.x * CELL_SIZE, startPos.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        ctx.fillStyle = END_COLOR;
        ctx.fillRect(endPos.x * CELL_SIZE, endPos.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    }

    function drawPlayer() {
        ctx.fillStyle = PLAYER_COLOR;
        ctx.fillRect(player.x * CELL_SIZE + 5, player.y * CELL_SIZE + 5, CELL_SIZE - 10, CELL_SIZE - 10);
    }

    function movePlayer(dx, dy) {
        if (gameOver) return;

        const nextX = player.x + dx;
        const nextY = player.y + dy;

        if (nextX >= 0 && nextX < MAZE_WIDTH && nextY >= 0 && nextY < MAZE_HEIGHT && maze[nextY][nextX] === 0) {
            player.x = nextX;
            player.y = nextY;
            stepsLeft--;
            updateGame();
        }
    }

    function updateGame() {
        stepsLeftSpan.textContent = stepsLeft;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawMaze();
        drawPlayer();
        checkConditions();
    }

    function checkConditions() {
        if (player.x === endPos.x && player.y === endPos.y) {
            gameOver = true;
            setTimeout(() => {
                if (confirm('恭喜你，成功走出迷宮！\n是否要重新開始一局？')) {
                    init();
                }
            }, 100);
        } else if (stepsLeft <= 0) {
            gameOver = true;
            setTimeout(() => {
                if (confirm('步數用完了，遊戲失敗！\n是否要重新開始一局？')) {
                    init();
                }
            }, 100);
        }
    }

    function handleKeyPress(e) {
        switch (e.key) {
            case 'ArrowUp': movePlayer(0, -1); break;
            case 'ArrowDown': movePlayer(0, 1); break;
            case 'ArrowLeft': movePlayer(-1, 0); break;
            case 'ArrowRight': movePlayer(1, 0); break;
        }
    }

    function init() {
        maze = generateMaze(MAZE_WIDTH, MAZE_HEIGHT);
        startPos = { x: 0, y: 0 };
        endPos = { x: MAZE_WIDTH - 1, y: MAZE_HEIGHT - 1 };
        if(maze[endPos.y][endPos.x] === 1) {
             maze[endPos.y][endPos.x] = 0; // Ensure exit is always open
             if(endPos.y > 0 && maze[endPos.y-1][endPos.x] === 1) maze[endPos.y-1][endPos.x] = 0;
             else if(endPos.x > 0) maze[endPos.y][endPos.x-1] = 0;
        }

        player = { ...startPos };
        stepsLeft = Math.floor(MAZE_WIDTH * MAZE_HEIGHT * 0.8);
        gameOver = false;

        window.removeEventListener('keydown', handleKeyPress);
        window.addEventListener('keydown', handleKeyPress);

        updateGame();
    }

    init();
});
