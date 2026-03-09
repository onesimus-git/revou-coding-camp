// Chart of Accounts (Daftar Akun)
const chartOfAccounts = [
    // Aset
    { kode: '1-1000', nama: 'Kas', kategori: 'Aset', normalSaldo: 'Debit' },
    { kode: '1-1100', nama: 'Bank', kategori: 'Aset', normalSaldo: 'Debit' },
    { kode: '1-1200', nama: 'Piutang Usaha', kategori: 'Aset', normalSaldo: 'Debit' },
    { kode: '1-1300', nama: 'Persediaan', kategori: 'Aset', normalSaldo: 'Debit' },
    { kode: '1-2000', nama: 'Peralatan', kategori: 'Aset', normalSaldo: 'Debit' },
    { kode: '1-2100', nama: 'Akumulasi Penyusutan Peralatan', kategori: 'Aset', normalSaldo: 'Kredit' },
    
    // Kewajiban
    { kode: '2-1000', nama: 'Utang Usaha', kategori: 'Kewajiban', normalSaldo: 'Kredit' },
    { kode: '2-1100', nama: 'Utang Bank', kategori: 'Kewajiban', normalSaldo: 'Kredit' },
    { kode: '2-1200', nama: 'Utang Gaji', kategori: 'Kewajiban', normalSaldo: 'Kredit' },
    
    // Modal
    { kode: '3-1000', nama: 'Modal Pemilik', kategori: 'Modal', normalSaldo: 'Kredit' },
    { kode: '3-2000', nama: 'Prive', kategori: 'Modal', normalSaldo: 'Debit' },
    
    // Pendapatan
    { kode: '4-1000', nama: 'Pendapatan Jasa', kategori: 'Pendapatan', normalSaldo: 'Kredit' },
    { kode: '4-2000', nama: 'Pendapatan Lain-lain', kategori: 'Pendapatan', normalSaldo: 'Kredit' },
    
    // Beban
    { kode: '5-1000', nama: 'Beban Gaji', kategori: 'Beban', normalSaldo: 'Debit' },
    { kode: '5-1100', nama: 'Beban Sewa', kategori: 'Beban', normalSaldo: 'Debit' },
    { kode: '5-1200', nama: 'Beban Listrik', kategori: 'Beban', normalSaldo: 'Debit' },
    { kode: '5-1300', nama: 'Beban Penyusutan', kategori: 'Beban', normalSaldo: 'Debit' },
    { kode: '5-1400', nama: 'Beban Lain-lain', kategori: 'Beban', normalSaldo: 'Debit' }
];

// Journal Entries Storage
let journalEntries = [];

// Load from localStorage
function loadData() {
    const saved = localStorage.getItem('journalEntries');
    if (saved) {
        journalEntries = JSON.parse(saved);
    }
}

// Save to localStorage
function saveData() {
    localStorage.setItem('journalEntries', JSON.stringify(journalEntries));
}

// Initialize
loadData();
