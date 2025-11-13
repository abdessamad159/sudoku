// ========== خوارزميات توليد السودوكو المتقدمة ==========

// توليد شبكة سودوكو مكتملة باستخدام backtracking
function generateSolvedSudoku() {
    const grid = Array(9).fill().map(() => Array(9).fill(0));
    
    function solve(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    const numbers = [1,2,3,4,5,6,7,8,9];
                    shuffleArray(numbers);
                    
                    for (let num of numbers) {
                        if (isValid(board, row, col, num)) {
                            board[row][col] = num;
                            
                            if (solve(board)) {
                                return true;
                            }
                            
                            board[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }
    
    solve(grid);
    return grid;
}

// خلط مصفوفة
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// التحقق من صحة الرقم في الموضع
function isValid(board, row, col, num) {
    for (let x = 0; x < 9; x++) {
        if (board[row][x] === num) return false;
    }
    
    for (let x = 0; x < 9; x++) {
        if (board[x][col] === num) return false;
    }
    
    const startRow = row - (row % 3);
    const startCol = col - (col % 3);
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[i + startRow][j + startCol] === num) return false;
        }
    }
    
    return true;
}

// تطبيق تحويلات على الشبكة
function transformGrid(grid) {
    let newGrid = JSON.parse(JSON.stringify(grid));
    const transformations = [
        swapRows, swapColumns, swapRowBlocks, swapColumnBlocks,
        transpose, swapNumbers
    ];
    
    for (let i = 0; i < 20; i++) {
        const randomTransform = transformations[Math.floor(Math.random() * transformations.length)];
        newGrid = randomTransform(newGrid);
    }
    
    return newGrid;
}

// تحويلات الشبكة
function swapRows(grid, row1, row2) {
    const newGrid = JSON.parse(JSON.stringify(grid));
    [newGrid[row1], newGrid[row2]] = [newGrid[row2], newGrid[row1]];
    return newGrid;
}

function swapColumns(grid, col1, col2) {
    const newGrid = JSON.parse(JSON.stringify(grid));
    for (let row = 0; row < 9; row++) {
        [newGrid[row][col1], newGrid[row][col2]] = [newGrid[row][col2], newGrid[row][col1]];
    }
    return newGrid;
}

function swapRowBlocks(grid) {
    const newGrid = JSON.parse(JSON.stringify(grid));
    const block1 = Math.floor(Math.random() * 3) * 3;
    const block2 = Math.floor(Math.random() * 3) * 3;
    if (block1 !== block2) {
        for (let i = 0; i < 3; i++) {
            [newGrid[block1 + i], newGrid[block2 + i]] = [newGrid[block2 + i], newGrid[block1 + i]];
        }
    }
    return newGrid;
}

function swapColumnBlocks(grid) {
    const newGrid = JSON.parse(JSON.stringify(grid));
    const block1 = Math.floor(Math.random() * 3) * 3;
    const block2 = Math.floor(Math.random() * 3) * 3;
    if (block1 !== block2) {
        for (let i = 0; i < 3; i++) {
            for (let row = 0; row < 9; row++) {
                [newGrid[row][block1 + i], newGrid[row][block2 + i]] = 
                [newGrid[row][block2 + i], newGrid[row][block1 + i]];
            }
        }
    }
    return newGrid;
}

function transpose(grid) {
    const newGrid = Array(9).fill().map(() => Array(9));
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            newGrid[col][row] = grid[row][col];
        }
    }
    return newGrid;
}

function swapNumbers(grid) {
    const newGrid = JSON.parse(JSON.stringify(grid));
    const num1 = Math.floor(Math.random() * 9) + 1;
    let num2 = Math.floor(Math.random() * 9) + 1;
    while (num2 === num1) {
        num2 = Math.floor(Math.random() * 9) + 1;
    }
    
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (newGrid[row][col] === num1) {
                newGrid[row][col] = num2;
            } else if (newGrid[row][col] === num2) {
                newGrid[row][col] = num1;
            }
        }
    }
    return newGrid;
}

// إنشاء اللغز بإزالة الخلايا
function createPuzzle(solvedGrid, difficulty) {
    const grid = JSON.parse(JSON.stringify(solvedGrid));
    let cellsToRemove;
    
    switch(difficulty) {
        case 'easy': cellsToRemove = 35; break;
        case 'medium': cellsToRemove = 45; break;
        case 'hard': cellsToRemove = 55; break;
        case 'expert': cellsToRemove = 60; break;
        default: cellsToRemove = 40;
    }
    
    const positions = [];
    for (let i = 0; i < 81; i++) {
        positions.push(i);
    }
    shuffleArray(positions);
    
    let removed = 0;
    let attempts = 0;
    
    while (removed < cellsToRemove && attempts < 200) {
        const pos = positions[removed];
        const row = Math.floor(pos / 9);
        const col = pos % 9;
        
        if (grid[row][col] !== 0) {
            const backup = grid[row][col];
            grid[row][col] = 0;
            
            if (!hasUniqueSolution(grid)) {
                grid[row][col] = backup;
            } else {
                removed++;
            }
        }
        attempts++;
    }
    
    return grid;
}

// التحقق من وجود حل وحيد
function hasUniqueSolution(grid) {
    let solutionCount = 0;
    
    function countSolutions(board) {
        if (solutionCount > 1) return;
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    for (let num = 1; num <= 9; num++) {
                        if (isValid(board, row, col, num)) {
                            board[row][col] = num;
                            countSolutions(board);
                            board[row][col] = 0;
                            
                            if (solutionCount > 1) return;
                        }
                    }
                    return;
                }
            }
        }
        solutionCount++;
    }
    
    const tempGrid = JSON.parse(JSON.stringify(grid));
    countSolutions(tempGrid);
    return solutionCount === 1;
}

// توليد شبكة سودوكو كاملة
function generateCompleteSudoku() {
    // 80% استخدام الخوارزمية المتقدمة، 20% استخدام backtracking
    if (Math.random() < 0.8) {
        const baseGrid = [
            [1,2,3,4,5,6,7,8,9],
            [4,5,6,7,8,9,1,2,3],
            [7,8,9,1,2,3,4,5,6],
            [2,3,4,5,6,7,8,9,1],
            [5,6,7,8,9,1,2,3,4],
            [8,9,1,2,3,4,5,6,7],
            [3,4,5,6,7,8,9,1,2],
            [6,7,8,9,1,2,3,4,5],
            [9,1,2,3,4,5,6,7,8]
        ];
        return transformGrid(baseGrid);
    } else {
        return generateSolvedSudoku();
    }
}

// ========== نظام المرشحات (Candidates) ==========

class AdvancedSolver {
    constructor(grid) {
        this.grid = JSON.parse(JSON.stringify(grid));
        this.candidates = this.initializeCandidates();
    }
    
    initializeCandidates() {
        const candidates = Array(9).fill().map(() => 
            Array(9).fill().map(() => new Set([1,2,3,4,5,6,7,8,9]))
        );
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.grid[row][col] !== 0) {
                    this.updateCandidates(candidates, row, col, this.grid[row][col]);
                }
            }
        }
        
        return candidates;
    }
    
    updateCandidates(candidates, row, col, num) {
        for (let c = 0; c < 9; c++) {
            candidates[row][c].delete(num);
        }
        
        for (let r = 0; r < 9; r++) {
            candidates[r][col].delete(num);
        }
        
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        
        for (let r = startRow; r < startRow + 3; r++) {
            for (let c = startCol; c < startCol + 3; c++) {
                candidates[r][c].delete(num);
            }
        }
        
        candidates[row][col].clear();
    }
    
    findNakedSingles() {
        const moves = [];
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.grid[row][col] === 0 && this.candidates[row][col].size === 1) {
                    const num = Array.from(this.candidates[row][col])[0];
                    moves.push({ row, col, num, technique: 'Naked Single' });
                }
            }
        }
        
        return moves;
    }
    
    findHiddenSingles() {
        const moves = [];
        
        for (let row = 0; row < 9; row++) {
            for (let num = 1; num <= 9; num++) {
                const positions = [];
                for (let col = 0; col < 9; col++) {
                    if (this.grid[row][col] === 0 && this.candidates[row][col].has(num)) {
                        positions.push(col);
                    }
                }
                if (positions.length === 1) {
                    moves.push({ 
                        row, 
                        col: positions[0], 
                        num, 
                        technique: 'Hidden Single in Row' 
                    });
                }
            }
        }
        
        for (let col = 0; col < 9; col++) {
            for (let num = 1; num <= 9; num++) {
                const positions = [];
                for (let row = 0; row < 9; row++) {
                    if (this.grid[row][col] === 0 && this.candidates[row][col].has(num)) {
                        positions.push(row);
                    }
                }
                if (positions.length === 1) {
                    moves.push({ 
                        row: positions[0], 
                        col, 
                        num, 
                        technique: 'Hidden Single in Column' 
                    });
                }
            }
        }
        
        for (let box = 0; box < 9; box++) {
            const startRow = Math.floor(box / 3) * 3;
            const startCol = (box % 3) * 3;
            
            for (let num = 1; num <= 9; num++) {
                const positions = [];
                for (let r = 0; r < 3; r++) {
                    for (let c = 0; c < 3; c++) {
                        const row = startRow + r;
                        const col = startCol + c;
                        if (this.grid[row][col] === 0 && this.candidates[row][col].has(num)) {
                            positions.push({ row, col });
                        }
                    }
                }
                if (positions.length === 1) {
                    moves.push({ 
                        row: positions[0].row, 
                        col: positions[0].col, 
                        num, 
                        technique: 'Hidden Single in Box' 
                    });
                }
            }
        }
        
        return moves;
    }
    
    findEasyMove() {
        const nakedSingles = this.findNakedSingles();
        if (nakedSingles.length > 0) {
            return nakedSingles[0];
        }
        
        const hiddenSingles = this.findHiddenSingles();
        if (hiddenSingles.length > 0) {
            return hiddenSingles[0];
        }
        
        return null;
    }
}