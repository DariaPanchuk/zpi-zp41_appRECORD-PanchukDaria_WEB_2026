import inquirer from "inquirer";
import qr from "qr-image";
import fs from "fs";
import path from "path";

const qrFolder = "qr_images";
const txtFolder = "url_texts";

fs.mkdirSync(qrFolder, { recursive: true });
fs.mkdirSync(txtFolder, { recursive: true });

inquirer
  .prompt([
    {
      message: "Type in your URL: ",
      name: "URL",
    },
  ])
  .then((answers) => {
    const url = answers.URL.trim();

    if (!url) {
      console.error("Помилка: URL не може бути порожнім.");
      return;
    }

    const timestamp = Date.now();
    const qrPath = path.join(qrFolder, `qr_${timestamp}.png`);
    const txtPath = path.join(txtFolder, `url_${timestamp}.txt`);

    const qr_svg = qr.image(url);
    qr_svg.pipe(fs.createWriteStream(qrPath));

    fs.writeFile(txtPath, url, (err) => {
      if (err) {
        console.error("Не вдалося зберегти текстовий файл:", err.message);
        return;
      }
      console.log(
        `Готово!\nQR збережено в: ${qrPath}\nURL збережено в: ${txtPath}`,
      );
    });
  })
  .catch((error) => {
    if (error.isTtyError) {
      console.error(
        "Помилка!",
      );
    } else {
      console.error("Сталася помилка:", error.message);
    }
  });
