const bar = document.getElementById('bar');
const nav = document.getElementById('navbar');
const close = document.getElementById('close');
if (bar) {
  bar.addEventListener('click', () => {
    nav.classList.add('active');
  });
}
if (close) {
  close.addEventListener('click', () => {
    nav.classList.remove('active');
  });
}

// Highlight the current page: works on localhost and Netlify
const getPageName = path =>
  path.split("/").pop().replace(".html", "").toLowerCase() || "index";

const currentPage = getPageName(window.location.pathname);

document.querySelectorAll("#navbar li a").forEach(link => {
  const linkPage = getPageName(link.getAttribute("href"));
  link.classList.toggle("active", linkPage === currentPage);
});




const container = document.querySelector("#products-container");
const cardPrototype = document.querySelector("#product1 .pro");
const details = document.querySelector("#pro-details");

// PRODUCT LISTING PAGE
if (container && cardPrototype) {
  // Remove the empty template card.
  cardPrototype.remove();

  fetch("./products.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Could not load products.json: ${response.status}`);
      }

      return response.json();
    })
    .then((products) => {
      products.forEach((product, index) => {
        const card = cardPrototype.cloneNode(true);

        const image = card.querySelector("img");
        image.src = product.image;
        image.alt = product.name || "Product image";

        card.querySelector("[brand]").textContent = product.brand ?? "";
        card.querySelector("[name]").textContent = product.name ?? "";
        card.querySelector("[price]").textContent =
          `₹ ${product.price ?? ""}`;

        // Open the details page when this card is clicked.
        card.addEventListener("click", () => {
          window.location.href = `sproduct.html?product=${index}`;
        });

        // Allow the card to be opened using the keyboard.
        card.tabIndex = 0;
        card.setAttribute("role", "link");

        card.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            window.location.href = `sproduct.html?product=${index}`;
          }
        });

        // Add the card directly to the container.
        container.appendChild(card);
      });
    })
    .catch((error) => {
      console.error("Error loading products:", error);
      container.textContent = "Could not load products. Check the console.";
    });
}

// PRODUCT DETAILS PAGE
if (details) {
  const productNumber = new URLSearchParams(window.location.search)
    .get("product");

  if (productNumber === null || !/^\d+$/.test(productNumber)) {
    details.textContent = "Product not found. Please select a product.";
  } else {
    fetch("./products.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Could not load products.json: ${response.status}`);
        }

        return response.json();
      })
      .then((products) => {
        const product = products[Number(productNumber)];

        if (!product) {
          details.textContent = "Product not found.";
          return;
        }

        const image = details.querySelector("img");
        image.src = product.image;
        image.alt = product.name || "Product image";

        details.querySelector("[brand]").textContent = product.brand ?? "";
        details.querySelector("[name]").textContent = product.name ?? "";
        details.querySelector("[price]").textContent =
          `₹ ${product.price ?? ""}`;
      })
      .catch((error) => {
        console.error("Error loading product:", error);
        details.textContent = "Could not load the product. Check the console.";
      });
  }
}




const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwCpIi4wdN29i_UmEN4czpE4bkMKAvIfj151IwU8TEFIdDv3kIR2zuExJikx9WcWvF5aA/exec";

emailjs.init({ publicKey: "eJ_6INiR6oHKLmfxR" });

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

document.getElementById("myForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const form = this;
  const btn = form.querySelector('button[name="btn"]');
  btn.disabled = true;
  btn.innerText = "Submitting...";

  const data = {
    Name: form.elements["Name"].value,
    Phone: form.elements["Phone"].value,
    Address: form.elements["Address"].value,
    Message: form.elements["Message"].value
  };

  try {
    const file = form.elements["File URL"].files[0];

    // 1. Save to Sheet and Drive
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        ...data,
        fileName: file.name,
        mimeType: file.type,
        fileData: await readFile(file)
      })
    });
    const result = await response.json();
    if (result.status !== "success") throw new Error(result.message);

    // 2. Send email with the image link
    try {
      await emailjs.send("service_h1flvbp", "template_xmib35s", {
        ...data,
        fileUrl: result.fileUrl
      });
      alert("Thank you! Your message and prescription have been submitted.");
    } catch (mailError) {
      console.error("Email error:", mailError);
      alert("Your details were saved, but the email notification failed.");
    }
    form.reset();
  } catch (error) {
    console.error("Submit error:", error);
    alert("Error submitting form. Please try again.");
  } finally {
    btn.disabled = false;
    btn.innerText = "Submit";
  }
});


// const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwCpIi4wdN29i_UmEN4czpE4bkMKAvIfj151IwU8TEFIdDv3kIR2zuExJikx9WcWvF5aA/exec"; // Paste your Web App URL here

// document.getElementById("myForm").addEventListener("submit", function (e) {
//   e.preventDefault(); // Stops the page from reloading

//   const form = this;
//   const btn = form.querySelector('button[name="btn"]');
//   const originalBtnText = btn.innerText;

//   btn.disabled = true;
//   btn.innerText = "Submitting...";

//   const fileInput = form.querySelector('input[name="File URL"]');
//   const file = fileInput.files[0];

//   // Helper function to send data to Google Sheets
//   function sendData(filePayload) {
//     const payload = {
//       Name: form.querySelector('input[name="Name"]').value,
//       Phone: form.querySelector('input[name="Phone"]').value,
//       Address: form.querySelector('input[name="Address"]').value,
//       Message: form.querySelector('input[name="Message"]').value,
//       ...filePayload
//     };

//     fetch(SCRIPT_URL, {
//       method: "POST",
//       body: JSON.stringify(payload)
//     })
//       .then(response => response.json())
//       .then(result => {
//         if (result.status === "success") {
//           alert("Thank you! Your message and prescription have been submitted.");
//           form.reset();
//         } else {
//           alert("Error submitting form: " + result.message);
//         }
//       })
//       .catch(error => {
//         alert("Network error. Please try again.");
//         console.error(error);
//       })
//       .finally(() => {
//         btn.disabled = false;
//         btn.innerText = originalBtnText;
//       });
//   }

//   // Read the file as Base64 before sending
//   if (file) {
//     const reader = new FileReader();
//     reader.onload = function () {
//       const base64Data = reader.result.split(",")[1];
//       sendData({
//         fileName: file.name,
//         mimeType: file.type,
//         fileData: base64Data
//       });
//     };
//     reader.readAsDataURL(file);
//   } else {
//     sendData({});
//   }
// });



