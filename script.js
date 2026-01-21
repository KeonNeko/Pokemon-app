const grid = document.getElementById('pokemon-grid');
const genStatsContainer = document.getElementById('gen-stats-container');
const checkboxGroup = document.getElementById('checkbox-group');
const showBtn = document.getElementById('show-all-btn');
const nextBtn = document.getElementById('next-all-btn');
const resetBtn = document.getElementById('reset-btn');

const genRanges = {
    1: { name: "カントー", start: 1, end: 151 },
    2: { name: "ジョウト", start: 152, end: 251 },
    3: { name: "ホウエン", start: 252, end: 386 },
    4: { name: "シンオウ", start: 387, end: 493 },
    5: { name: "イッシュ", start: 494, end: 649 },
    6: { name: "カロス", start: 650, end: 721 },
    7: { name: "アローラ", start: 722, end: 809 },
    8: { name: "ガラル等", start: 810, end: 905 },
    9: { name: "パルデア", start: 906, end: 1025 }
};

const typeTranslations = { normal: "ノーマル", fire: "ほのお", water: "みず", grass: "くさ", electric: "でんき", ice: "こおり", fighting: "かくとう", poison: "どく", ground: "じめん", flying: "ひこう", psychic: "エスパー", bug: "むし", rock: "いわ", ghost: "ゴースト", dragon: "ドラゴン", steel: "はがね", fairy: "フェアリー", dark: "あく" };

let seenIds = JSON.parse(localStorage.getItem('seenPokemonIds')) || [];

// 画面の初期化：チェックボックスと進捗ボードを作成
function initApp() {
    checkboxGroup.innerHTML = "";
    Object.keys(genRanges).forEach(gen => {
        checkboxGroup.innerHTML += `<label><input type="checkbox" class="gen-check" value="${gen}" checked> 第${gen}</label>`;
    });
    updateProgressBoard();
}

function updateProgressBoard() {
    genStatsContainer.innerHTML = "";
    Object.keys(genRanges).forEach(gen => {
        const range = genRanges[gen];
        let seenCount = 0;
        for (let i = range.start; i <= range.end; i++) {
            if (seenIds.includes(i)) seenCount++;
        }
        const total = range.end - range.start + 1;
        const isComplete = seenCount === total;
        genStatsContainer.innerHTML += `
            <div class="gen-stat-item ${isComplete ? 'stat-complete' : ''}">
                第${gen}: ${seenCount}/${total}
            </div>
        `;
    });
}

async function fetch10Pokemon() {
    const selectedGens = Array.from(document.querySelectorAll('.gen-check:checked')).map(cb => cb.value);
    const mode = document.querySelector('input[name="mode"]:checked').value;
    
    if (selectedGens.length === 0) return alert("世代を選択してください");

    let candidateIds = [];
    selectedGens.forEach(gen => {
        const range = genRanges[gen];
        for (let i = range.start; i <= range.end; i++) {
            if (mode === 'all' || !seenIds.includes(i)) candidateIds.push(i);
        }
    });

    if (candidateIds.length === 0) return alert("選択範囲はすべて確認済みです！");

    grid.innerHTML = "読み込み中...";
    const selectedIds = candidateIds.sort(() => 0.5 - Math.random()).slice(0, 10);
    
    const results = await Promise.all(selectedIds.map(async id => {
        if (!seenIds.includes(id)) seenIds.push(id);
        return await getPokemonData(id);
    }));

    localStorage.setItem('seenPokemonIds', JSON.stringify(seenIds));
    updateProgressBoard();

    grid.innerHTML = "";
    results.forEach(data => {
        const card = document.createElement('div');
        card.className = 'pokemon-card';
        card.innerHTML = `<img src="${data.image}"><div class="name-label hidden">${data.name}</div><div class="type-label hidden">${data.types}</div>`;
        grid.appendChild(card);
    });
}

async function getPokemonData(id) {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const pokemon = await res.json();
    const resSpec = await fetch(pokemon.species.url);
    const species = await resSpec.json();
    const jpName = species.names.find(n => n.language.name === "ja").name;
    const jpTypes = pokemon.types.map(t => typeTranslations[t.type.name] || t.type.name).join('/');
    return { name: jpName, image: pokemon.sprites.other['official-artwork'].front_default, types: jpTypes };
}

showBtn.onclick = () => document.querySelectorAll('.name-label, .type-label').forEach(el => el.classList.remove('hidden'));
nextBtn.onclick = fetch10Pokemon;
resetBtn.onclick = () => { if(confirm("記録を消去しますか？")){ seenIds=[]; localStorage.removeItem('seenPokemonIds'); updateProgressBoard(); } };

initApp();
fetch10Pokemon();