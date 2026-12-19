// Copia o motor para outputs, onde o servidor local e a publicação o procuram.
const fs=require('fs');for(const f of ['stockfish-19.js','stockfish-19.wasm'])fs.copyFileSync('node_modules/stockfish/bin/'+f,'../outputs/'+f)
