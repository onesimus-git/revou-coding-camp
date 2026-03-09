// Navigation
function showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => page.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(`${pageName}-page`).classList.remove('hidden');
    event.target.classList.add('active');
    
    if (pageName === 'jurnal') renderJurnal();
    else if (pageName === 'buku-besar') renderBukuBesar();
    else if (pageName === 'neraca-saldo') renderNeracaSaldo();
    else if (pageName === 'laba-rugi') renderLabaRugi();
    else if (pageName === 'neraca') renderNeraca();
}

// Initialize Account Dropdowns
function initAccountDropdowns() {
    const debitSelect = document.getElementById('akun-debit');
    const kreditSelect = document.getElementById('akun-kredit');
    const filterSelect = document.getElementById('filter-akun');
    
    chartOfAccounts.forEach(account => {
        const option1 = new Option(`${account.kode} - ${account.nama}`, account.kode);
        const option2 = new Option(`${account.kode} - ${account.nama}`, account.kode);
        const option3 = new Option(`${account.kode} - ${account.nama}`, account.kode);
        
        debitSelect.add(option1);
        kreditSelect.add(option2);
        filterSelect.add(option3);
    });
}

// Add Journal Entry
document.getElementById('jurnal-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const tanggal = document.getElementById('tanggal').value;
    const keterangan = document.getElementById('keterangan').value;
    const akunDebit = document.getElementById('akun-debit').value;
    const akunKredit = document.getElementById('akun-kredit').value;
    const jumlah = parseFloat(document.getElementById('jumlah').value);
    
    const entry = {
        id: Date.now(),
        tanggal,
        keterangan,
        transaksi: [
            { akun: akunDebit, debit: jumlah, kredit: 0 },
            { akun: akunKredit, debit: 0, kredit: jumlah }
        ]
    };
    
    journalEntries.push(entry);
    saveData();
    renderJurnal();
    this.reset();
});

// Render Journal Table
function renderJurnal() {
    const tbody = document.getElementById('jurnal-table');
    tbody.innerHTML = '';
    
    journalEntries.forEach(entry => {
        entry.transaksi.forEach((trans, idx) => {
            const row = tbody.insertRow();
            
            if (idx === 0) {
                row.innerHTML = `
                    <td class="border px-4 py-2" rowspan="${entry.transaksi.length}">${entry.tanggal}</td>
                    <td class="border px-4 py-2" rowspan="${entry.transaksi.length}">${entry.keterangan}</td>
                    <td class="border px-4 py-2">${getAccountName(trans.akun)}</td>
                    <td class="border px-4 py-2 text-right">${trans.debit > 0 ? formatCurrency(trans.debit) : ''}</td>
                    <td class="border px-4 py-2 text-right">${trans.kredit > 0 ? formatCurrency(trans.kredit) : ''}</td>
                    <td class="border px-4 py-2 text-center" rowspan="${entry.transaksi.length}">
                        <button onclick="deleteEntry(${entry.id})" class="text-red-600 hover:text-red-800">Hapus</button>
                    </td>
                `;
            } else {
                row.innerHTML = `
                    <td class="border px-4 py-2">${getAccountName(trans.akun)}</td>
                    <td class="border px-4 py-2 text-right">${trans.debit > 0 ? formatCurrency(trans.debit) : ''}</td>
                    <td class="border px-4 py-2 text-right">${trans.kredit > 0 ? formatCurrency(trans.kredit) : ''}</td>
                `;
            }
        });
    });
}

// Delete Entry
function deleteEntry(id) {
    if (confirm('Hapus jurnal ini?')) {
        journalEntries = journalEntries.filter(e => e.id !== id);
        saveData();
        renderJurnal();
    }
}

// Render Buku Besar
function renderBukuBesar() {
    const filterAkun = document.getElementById('filter-akun').value;
    const content = document.getElementById('buku-besar-content');
    
    const accounts = filterAkun ? [filterAkun] : chartOfAccounts.map(a => a.kode);
    let html = '';
    
    accounts.forEach(kodeAkun => {
        const account = chartOfAccounts.find(a => a.kode === kodeAkun);
        const transactions = [];
        let saldo = 0;
        
        journalEntries.forEach(entry => {
            entry.transaksi.forEach(trans => {
                if (trans.akun === kodeAkun) {
                    saldo += trans.debit - trans.kredit;
                    transactions.push({
                        tanggal: entry.tanggal,
                        keterangan: entry.keterangan,
                        debit: trans.debit,
                        kredit: trans.kredit,
                        saldo: saldo
                    });
                }
            });
        });
        
        if (transactions.length > 0 || filterAkun) {
            html += `
                <div class="mb-6">
                    <h3 class="font-bold mb-2">${account.kode} - ${account.nama}</h3>
                    <table class="w-full border-collapse text-sm">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="border px-2 py-1 text-left">Tanggal</th>
                                <th class="border px-2 py-1 text-left">Keterangan</th>
                                <th class="border px-2 py-1 text-right">Debit</th>
                                <th class="border px-2 py-1 text-right">Kredit</th>
                                <th class="border px-2 py-1 text-right">Saldo</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${transactions.map(t => `
                                <tr>
                                    <td class="border px-2 py-1">${t.tanggal}</td>
                                    <td class="border px-2 py-1">${t.keterangan}</td>
                                    <td class="border px-2 py-1 text-right">${t.debit > 0 ? formatCurrency(t.debit) : ''}</td>
                                    <td class="border px-2 py-1 text-right">${t.kredit > 0 ? formatCurrency(t.kredit) : ''}</td>
                                    <td class="border px-2 py-1 text-right">${formatCurrency(Math.abs(t.saldo))}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }
    });
    
    content.innerHTML = html || '<p class="text-gray-500">Tidak ada transaksi</p>';
}

// Render Neraca Saldo
function renderNeracaSaldo() {
    const tbody = document.getElementById('neraca-saldo-table');
    tbody.innerHTML = '';
    
    let totalDebit = 0;
    let totalKredit = 0;
    
    chartOfAccounts.forEach(account => {
        let debit = 0;
        let kredit = 0;
        
        journalEntries.forEach(entry => {
            entry.transaksi.forEach(trans => {
                if (trans.akun === account.kode) {
                    debit += trans.debit;
                    kredit += trans.kredit;
                }
            });
        });
        
        const saldo = debit - kredit;
        
        if (saldo !== 0) {
            const row = tbody.insertRow();
            const saldoDebit = saldo > 0 ? saldo : 0;
            const saldoKredit = saldo < 0 ? Math.abs(saldo) : 0;
            
            row.innerHTML = `
                <td class="border px-4 py-2">${account.kode}</td>
                <td class="border px-4 py-2">${account.nama}</td>
                <td class="border px-4 py-2 text-right">${saldoDebit > 0 ? formatCurrency(saldoDebit) : ''}</td>
                <td class="border px-4 py-2 text-right">${saldoKredit > 0 ? formatCurrency(saldoKredit) : ''}</td>
            `;
            
            totalDebit += saldoDebit;
            totalKredit += saldoKredit;
        }
    });
    
    const totalRow = tbody.insertRow();
    totalRow.className = 'bg-gray-100 font-bold';
    totalRow.innerHTML = `
        <td class="border px-4 py-2" colspan="2">TOTAL</td>
        <td class="border px-4 py-2 text-right">${formatCurrency(totalDebit)}</td>
        <td class="border px-4 py-2 text-right">${formatCurrency(totalKredit)}</td>
    `;
}

// Render Laporan Laba Rugi
function renderLabaRugi() {
    const content = document.getElementById('laba-rugi-content');
    
    let totalPendapatan = 0;
    let totalBeban = 0;
    let pendapatanHtml = '';
    let bebanHtml = '';
    
    chartOfAccounts.forEach(account => {
        let saldo = 0;
        
        journalEntries.forEach(entry => {
            entry.transaksi.forEach(trans => {
                if (trans.akun === account.kode) {
                    saldo += trans.kredit - trans.debit;
                }
            });
        });
        
        if (account.kategori === 'Pendapatan' && saldo !== 0) {
            totalPendapatan += saldo;
            pendapatanHtml += `
                <tr>
                    <td class="px-4 py-1">${account.nama}</td>
                    <td class="px-4 py-1 text-right">${formatCurrency(saldo)}</td>
                </tr>
            `;
        } else if (account.kategori === 'Beban' && saldo !== 0) {
            const bebanAmount = Math.abs(saldo);
            totalBeban += bebanAmount;
            bebanHtml += `
                <tr>
                    <td class="px-4 py-1">${account.nama}</td>
                    <td class="px-4 py-1 text-right">${formatCurrency(bebanAmount)}</td>
                </tr>
            `;
        }
    });
    
    const labaRugi = totalPendapatan - totalBeban;
    
    content.innerHTML = `
        <div class="max-w-2xl mx-auto">
            <table class="w-full">
                <tr class="border-b-2">
                    <td class="px-4 py-2 font-bold">PENDAPATAN</td>
                    <td></td>
                </tr>
                ${pendapatanHtml}
                <tr class="border-t font-bold">
                    <td class="px-4 py-2">Total Pendapatan</td>
                    <td class="px-4 py-2 text-right">${formatCurrency(totalPendapatan)}</td>
                </tr>
                <tr class="border-b-2">
                    <td class="px-4 py-2 font-bold pt-4">BEBAN</td>
                    <td></td>
                </tr>
                ${bebanHtml}
                <tr class="border-t font-bold">
                    <td class="px-4 py-2">Total Beban</td>
                    <td class="px-4 py-2 text-right">${formatCurrency(totalBeban)}</td>
                </tr>
                <tr class="border-t-2 border-b-2 font-bold text-lg">
                    <td class="px-4 py-3">${labaRugi >= 0 ? 'LABA BERSIH' : 'RUGI BERSIH'}</td>
                    <td class="px-4 py-3 text-right">${formatCurrency(Math.abs(labaRugi))}</td>
                </tr>
            </table>
        </div>
    `;
}

// Render Neraca
function renderNeraca() {
    const content = document.getElementById('neraca-content');
    
    const aset = { lancar: [], tetap: [], total: 0 };
    const kewajiban = { items: [], total: 0 };
    const modal = { items: [], total: 0 };
    
    // Hitung Laba/Rugi
    let labaRugi = 0;
    chartOfAccounts.forEach(account => {
        let saldo = 0;
        journalEntries.forEach(entry => {
            entry.transaksi.forEach(trans => {
                if (trans.akun === account.kode) {
                    saldo += trans.kredit - trans.debit;
                }
            });
        });
        
        if (account.kategori === 'Pendapatan') {
            labaRugi += saldo;
        } else if (account.kategori === 'Beban') {
            labaRugi += saldo;
        }
    });
    
    // Kelompokkan Akun
    chartOfAccounts.forEach(account => {
        let saldo = 0;
        
        journalEntries.forEach(entry => {
            entry.transaksi.forEach(trans => {
                if (trans.akun === account.kode) {
                    saldo += trans.debit - trans.kredit;
                }
            });
        });
        
        if (saldo !== 0) {
            if (account.kategori === 'Aset') {
                const item = { nama: account.nama, saldo: saldo };
                if (account.kode.startsWith('1-1')) {
                    aset.lancar.push(item);
                } else {
                    aset.tetap.push(item);
                }
                aset.total += saldo;
            } else if (account.kategori === 'Kewajiban') {
                kewajiban.items.push({ nama: account.nama, saldo: Math.abs(saldo) });
                kewajiban.total += Math.abs(saldo);
            } else if (account.kategori === 'Modal') {
                modal.items.push({ nama: account.nama, saldo: Math.abs(saldo) });
                modal.total += Math.abs(saldo);
            }
        }
    });
    
    modal.total += labaRugi;
    
    content.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Aset -->
            <div>
                <h3 class="font-bold text-lg mb-3 border-b-2 pb-2">ASET</h3>
                
                <div class="mb-4">
                    <p class="font-semibold mb-2">Aset Lancar</p>
                    ${aset.lancar.map(item => `
                        <div class="flex justify-between px-4 py-1">
                            <span>${item.nama}</span>
                            <span>${formatCurrency(item.saldo)}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="mb-4">
                    <p class="font-semibold mb-2">Aset Tetap</p>
                    ${aset.tetap.map(item => `
                        <div class="flex justify-between px-4 py-1">
                            <span>${item.nama}</span>
                            <span>${formatCurrency(item.saldo)}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="border-t-2 pt-2 font-bold">
                    <div class="flex justify-between px-4 py-2">
                        <span>TOTAL ASET</span>
                        <span>${formatCurrency(aset.total)}</span>
                    </div>
                </div>
            </div>
            
            <!-- Kewajiban & Modal -->
            <div>
                <h3 class="font-bold text-lg mb-3 border-b-2 pb-2">KEWAJIBAN & MODAL</h3>
                
                <div class="mb-4">
                    <p class="font-semibold mb-2">Kewajiban</p>
                    ${kewajiban.items.map(item => `
                        <div class="flex justify-between px-4 py-1">
                            <span>${item.nama}</span>
                            <span>${formatCurrency(item.saldo)}</span>
                        </div>
                    `).join('')}
                    <div class="flex justify-between px-4 py-1 font-semibold border-t mt-2 pt-2">
                        <span>Total Kewajiban</span>
                        <span>${formatCurrency(kewajiban.total)}</span>
                    </div>
                </div>
                
                <div class="mb-4">
                    <p class="font-semibold mb-2">Modal</p>
                    ${modal.items.map(item => `
                        <div class="flex justify-between px-4 py-1">
                            <span>${item.nama}</span>
                            <span>${formatCurrency(item.saldo)}</span>
                        </div>
                    `).join('')}
                    <div class="flex justify-between px-4 py-1">
                        <span>${labaRugi >= 0 ? 'Laba Bersih' : 'Rugi Bersih'}</span>
                        <span>${formatCurrency(Math.abs(labaRugi))}</span>
                    </div>
                    <div class="flex justify-between px-4 py-1 font-semibold border-t mt-2 pt-2">
                        <span>Total Modal</span>
                        <span>${formatCurrency(modal.total)}</span>
                    </div>
                </div>
                
                <div class="border-t-2 pt-2 font-bold">
                    <div class="flex justify-between px-4 py-2">
                        <span>TOTAL KEWAJIBAN & MODAL</span>
                        <span>${formatCurrency(kewajiban.total + modal.total)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Helper Functions
function getAccountName(kode) {
    const account = chartOfAccounts.find(a => a.kode === kode);
    return account ? `${account.kode} - ${account.nama}` : kode;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initAccountDropdowns();
    document.getElementById('tanggal').valueAsDate = new Date();
    renderJurnal();
    document.querySelector('.nav-btn').classList.add('active');
});
