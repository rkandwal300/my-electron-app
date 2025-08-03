const form = document.querySelector("#img-form");
const img = document.querySelector("#img");
const outputPath = document.querySelector("#output-path");
const filename = document.querySelector("#filename");
const heightInput = document.querySelector("#height");
const widthInput = document.querySelector("#width");

const alertToast = (message, success) => {
  Toastify.toast({
    text: message,
    duration: 5000,
    close: false,
    style: {
      height: "40px",
      background: success ? "green" : "red",
      color: "white",
      textAlign: "center",
    },
  });
};

// send image data to main
const resizeImage = async (e) => {
  e.preventDefault();
  if (!img.files[0]) {
    alertToast("Please upload an image");
    return;
  }
  const width = widthInput.value;
  const height = heightInput.value;
  const file = img.files[0];
  if (!height || !width) {
    alertToast("Please fill height and width");
    return;
  }
  const arrayBuffer = await file.arrayBuffer();
  const buffer = bufferUtils.fromArrayBuffer(arrayBuffer);
  
  // Send buffer, original filename, and destination path to main process
  ipcRenderer.send("image:resize", {
    buffer,
    filename: file.name,
    height,
    width,
    dest: "C:\\Users\\rahul\\imageResizer",
  });
};

const isFileImage = (file) => {
  if (!file) return false;
  const acceptedImageTypes = ["image/gif", "image/jpeg", "image/png"];
  return acceptedImageTypes.includes(file["type"]);
};

const loadImage = (e) => {
  const file = e.target.files[0];
  if (!isFileImage(file)) {
    alertToast("Please Select an image");
    return;
  } 
  const image = new Image();
  image.src = URL.createObjectURL(file);
  image.onload = function () {
    widthInput.value = this.width;
    heightInput.value = this.height;
    outputPath.innerText = path.join(os.homedir(), "imageResizer");
  };

  form.style.display = "block";
  filename.innerText = file.name;
};
// When done, show message
ipcRenderer.on("image:done", () =>
  alertToast(`Image resized to ${heightInput.value} x ${widthInput.value}`, true)
);

img.addEventListener("change", loadImage);
// Form submit listener
form.addEventListener("submit", resizeImage);
