let bukuList = [];

let isEditMode = false;
let bukuIdEdit = null;

const formInputBuku = document.getElementById('formInputBuku');
const inputJudul = document.getElementById('judul');
const inputPenulis = document.getElementById('penulis');
const inputNumber = document.getElementById('tahun');
const inputIsComplete = document.getElementById('isComplete');
const belumDibacaContainer = document.getElementById('belumDibacaContainer');
const sudahDibacaContainer = document.getElementById('sudahDibacaContainer');
const buttonSubmit = document.getElementById('form-submit-btn')

formInputBuku.addEventListener('submit', function(e) {
    e.preventDefault();

    const judul = inputJudul.value.trim();
    const penulis = inputPenulis.value.trim();
    const tahun = parseInt(inputNumber.value);
    const isComplete = inputIsComplete.checked;

    if (isEditMode) {
        const bukuIndex = bukuList.findIndex(b => b.id === bukuIdEdit);
        if (bukuIndex !== -1) {
            bukuList[bukuIndex].judul = judul;
            bukuList[bukuIndex].penulis = penulis;
            bukuList[bukuIndex].tahun = tahun;
            bukuList[bukuIndex].isComplete = isComplete;
        }

        simpanKeLocalStorage();
        renderBuku();

        isEditMode = false;
        bukuIdEdit = null;
        document.querySelector('#form-submit-btn').textContent = 'Tambahkan Buku';
        formInputBuku.reset();
        setDisableActionButton(false);
        return;
    }

    // Cek duplikat buku
    const isDuplicate = bukuList.some(buku =>
        buku.judul.toLowerCase() === judul.toLowerCase() &&
        buku.penulis.toLowerCase() === penulis.toLowerCase() &&
        buku.tahun === tahun
    );

    if (isDuplicate) {
        alert('Buku ini Sudah Ada di Koleksi Kamu');
        return;
    }

    const bukuBaru = {
        id: +new Date(),
        judul,
        penulis,
        tahun,
        isComplete
    };

    bukuList.unshift(bukuBaru);
    simpanKeLocalStorage();
    renderBuku();
    formInputBuku.reset();
    setDisableActionButton(false);
});

function simpanKeLocalStorage() {
    localStorage.setItem('Buku-List', JSON.stringify(bukuList));
}

function renderBuku(list = bukuList) {
    belumDibacaContainer.innerHTML = '';
    sudahDibacaContainer.innerHTML = '';

    for (const buku of list) {
        const card = document.createElement('div');
        card.classList.add('book-card');
        card.innerHTML = `
        <div class='card-content'>
            <div>
                <h3>${buku.judul}</h3>
                <p>Penulis: ${buku.penulis}</p>
                <p>Tahun: ${buku.tahun}</p>
                <p>Status: ${buku.isComplete ? '✅ Selesai' : '🕒 Belum selesai'}</p>
            </div>
            <div class='tombol-wrapper'>
                <button class='ubah-btn' data-id='${buku.id}'>Ubah Status</button>
                <button class='edit-btn' data-id='${buku.id}'>Edit</button>
                <button class='hapus-btn' data-id='${buku.id}'>Hapus</button>
            </div>
        </div>
        `;

        card.querySelector('.edit-btn').addEventListener('click', function() {
            isEditMode = true;
            bukuIdEdit = buku.id;
            inputJudul.value = buku.judul;
            inputPenulis.value = buku.penulis;
            inputNumber.value = buku.tahun;
            inputIsComplete.checked = buku.isComplete;
            document.getElementById('form-submit-btn').textContent = 'Simpan Perubahan';
            document.querySelector('#formInputBuku').scrollIntoView({ behavior: 'smooth' });
            setDisableActionButton(true);
        });

        card.querySelector('.ubah-btn').addEventListener('click', function() {
            ubahStatusBuku(buku.id);
        });

        card.querySelector('.hapus-btn').addEventListener('click', function() {
            hapusBuku(buku.id);
        });

        if (buku.isComplete) {
            sudahDibacaContainer.prepend(card);
        } else {
            belumDibacaContainer.prepend(card);
        }
    }
}

function setDisableActionButton(disable) {
    const deleteButtons = document.querySelectorAll('.hapus-btn');
    const statusButtons = document.querySelectorAll('.ubah-btn');
    const searchButton = document.getElementById('searchBtn');

    deleteButtons.forEach(btn => btn.disabled = disable);
    statusButtons.forEach(btn => btn.disabled = disable);
    if (searchButton) searchButton.disabled = disable;
}

function ubahStatusBuku(id) {
    for (const buku of bukuList) {
        if (buku.id === id) {
            buku.isComplete = !buku.isComplete;
            break;
        }
    }
    simpanKeLocalStorage();
    renderBuku();
}

function hapusBuku(id) {
    bukuList = bukuList.filter(buku => buku.id !== id);
    simpanKeLocalStorage();
    renderBuku();
}


const formCariJudul = document.getElementById("cariJudul")
const inputCariBuku = document.getElementById("cariBuku")

formCariJudul.addEventListener("submit", function(e) {
    e.preventDefault();

    let keyword = inputCariBuku.value.trim().toLowerCase();
        
    if (keyword === "") {
        renderBuku();
        return;
    }

    let hasilPakeArrowCanggi = bukuList.filter(buku => buku.judul.toLowerCase().includes(keyword));

    // let hasilPakeArrowBiasa = bukuList.filter((buku) => {
    //     return buku.judul.toLowerCase().includes(keyword)
    // })

    // let hasilFunctionKuno = bukuList.filter(function(buku){
    //     return buku.judul.toLowerCase().includes(keyword)
    // })

    renderBuku(hasilPakeArrowCanggi);
});

window.addEventListener('DOMContentLoaded', function() {
    const dataTersimpan = localStorage.getItem('Buku-List');
    if (dataTersimpan) {
        bukuList = JSON.parse(dataTersimpan);
    }
    renderBuku();
});
