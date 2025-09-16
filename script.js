const fileColumns = document.getElementById("fileColumns");

// Buat 20 kolom file input
for (let i = 1; i <= 20; i++) {
  const box = document.createElement("div");
  box.className = "file-box";

  const filename = document.createElement("input");
  filename.placeholder = `Nama file untuk kolom ${i}`;
  filename.className = "file-name";

  const textarea = document.createElement("textarea");
  textarea.placeholder = "Isi nomor (satu per baris)\nGunakan baris kosong/teks untuk pisah Admin -> Navy";

  const button = document.createElement("button");
  button.textContent = "Download .vcf";
  button.addEventListener("click", () => {
    generateVCF(filename.value.trim(), textarea.value.trim());
  });

  box.appendChild(filename);
  box.appendChild(textarea);
  box.appendChild(button);
  fileColumns.appendChild(box);
}

function generateVCF(fileName, rawText) {
  const namaAdmin = document.getElementById("namaAdmin").value.trim() || "ADMIN";
  const namaNavy = document.getElementById("namaNavy").value.trim() || "NAVY";

  const tambahanAdmin = document.getElementById("extraAdmin").value.trim().split('\n').filter(Boolean);
  const tambahanNavy = document.getElementById("extraNavy").value.trim().split('\n').filter(Boolean);

  let lines = rawText.split('\n').map(l => l.trim());

  let adminPart = [];
  let navyPart = [];

  let switchToNavy = false;
  let foundAdmin = false;

  lines.forEach(l => {
    if (!l) {
      // baris kosong jadi pemisah
      if (foundAdmin) switchToNavy = true;
      return;
    }

    if (!/^\+?\d+$/.test(l)) {
      // baris berisi huruf / simbol jadi pemisah
      if (foundAdmin) switchToNavy = true;
      return;
    }

    // Normalisasi nomor
    let nomor = l.replace(/[^\d+]/g, '');
    let nomorFix = nomor.startsWith('+') ? nomor : '+' + nomor;

    if (/^(\+\d{10,})$/.test(nomorFix)) {
      if (!switchToNavy) {
        foundAdmin = true;
        adminPart.push(nomorFix);
      } else {
        navyPart.push(nomorFix);
      }
    }
  });

  let contacts = [];
  let adminCount = 0;
  let navyCount = 0;

  adminPart.forEach(num => {
    adminCount++;
    contacts.push({ name: `${namaAdmin} ${adminCount}`, phone: num });
  });

  navyPart.forEach(num => {
    navyCount++;
    contacts.push({ name: `${namaNavy} ${navyCount}`, phone: num });
  });

  // Tambahan manual
  tambahanAdmin.forEach(n => {
    let nomor = n.replace(/[^\d+]/g, '');
    let nomorFix = nomor.startsWith('+') ? nomor : '+' + nomor;
    if (/^(\+\d{10,})$/.test(nomorFix)) {
      adminCount++;
      contacts.push({ name: `${namaAdmin} ${adminCount}`, phone: nomorFix });
    }
  });

  tambahanNavy.forEach(n => {
    let nomor = n.replace(/[^\d+]/g, '');
    let nomorFix = nomor.startsWith('+') ? nomor : '+' + nomor;
    if (/^(\+\d{10,})$/.test(nomorFix)) {
      navyCount++;
      contacts.push({ name: `${namaNavy} ${navyCount}`, phone: nomorFix });
    }
  });

  // Buat isi file .vcf
  let vcfContent = contacts
    .map(c => `BEGIN:VCARD\nVERSION:3.0\nFN:${c.name}\nTEL;TYPE=CELL:${c.phone}\nEND:VCARD`)
    .join('\n');

  const blob = new Blob([vcfContent], { type: "text/vcard" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `ADMIN NAVY ${fileName || 'contacts'}.vcf`;
  a.click();
}

// Fungsi isi otomatis
function isiOtomatis() {
  const rangeInput = document.getElementById("rangeNomor").value.trim();
  const perBagian = parseInt(document.getElementById("perBagian").value.trim());

  if (!/^(\d+)-(\d+)$/.test(rangeInput) || isNaN(perBagian) || perBagian <= 0) {
    alert("Isi format rentang dengan benar, contoh: 123-152 dan bagi per berapa.");
    return;
  }

  const [mulai, akhir] = rangeInput.split('-').map(Number);
  const total = akhir - mulai + 1;
  const fileInputs = document.querySelectorAll(".file-name");

  let counter = 0;
  for (let i = 0; i < total; i += perBagian) {
    const from = mulai + i;
    const to = Math.min(mulai + i + perBagian - 1, akhir);
    if (fileInputs[counter]) {
      fileInputs[counter].value = `${from}-${to}`;
      counter++;
    } else {
      break;
    }
  }
}

// Fungsi hapus otomatis
function hapusOtomatis() {
  const fileInputs = document.querySelectorAll(".file-name");
  fileInputs.forEach(input => input.value = "");
}
