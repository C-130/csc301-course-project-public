/**
 * Handles file input changes, validating file size and type before uploading.
 *
 * @param {Event} evt - The file input change event.
 * @param {Object} [options={}] - Optional settings for validation.
 * @param {number} [options.maxSizeMB] - Maximum allowed file size in megabytes.
 * @param {string[]} [options.permittedTypes] - Array of permitted MIME types.
 * @param {Function} setFileUpload - Callback to set the selected file if valid.
 */
export function handleFileChange(evt, options = {}, setFileUpload) {
  const selected = evt.target.files[0];
  if (selected) {
    const {maxSizeMB, permittedTypes} = options; // Use MIMEType for permittedTypes
    if (maxSizeMB && selected.size > maxSizeMB * 1024 * 1024) {
      evt.target.value = "";
      return alert(`File size exceeds limit. Max size allowed: ${maxSizeMB}MB.`);
    }
    if (permittedTypes && !permittedTypes.includes(selected.type)) {
      evt.target.value = "";
      return alert(`Unsupported file type. Allowed types: ${permittedTypes}`);
    }
    setFileUpload(selected);
  }
}

/**
 * Handles form submission for file uploads.
 *
 * Prevents default form behavior, checks for file selection, uploads the file and usage data
 * to the server, handles errors, and updates state on success.
 *
 * @param {Event} evt - The form submission event.
 * @param {File} fileUpload - The file to be uploaded.
 * @param {string} usage - Usage information for the file.
 * @param {Function} updateState - Callback to update state after successful upload.
 */
export async function handleSubmit(evt, fileUpload, usage, updateState) {
  evt.preventDefault();
  if (!fileUpload) {
    return alert("No file selected");
  }
  const data = new FormData();
  data.append("file", fileUpload);
  data.append("usage", usage);
  const response = await fetch("/api/manage_files/upload", {
    method: "POST",
    body: data,
    credentials: "include"
  });
  if (!response.ok) {
    const errorMsg = await response.json().then(body => body.error);
    return alert(errorMsg);
  } else {
    updateState();
  }
};

/**
 * Deletes a file by name via an API call and updates state on success.
 *
 * @param {string} name - The name of the file to delete.
 * @param {Function} updateState - Callback to update state after deletion.
 */
export async function handleDelete(name, updateState) {
  const response = await fetch(`/api/manage_files/delete?filename=${encodeURIComponent(name)}`, {
    method: "DELETE",
    credentials: "include"
  });
  if (!response.ok) {
    const errorMsg = await response.json().then(body => body.error);
    return alert(errorMsg);
  } else {
    updateState();
  }
}

/**
 * Downloads a file from the server by filename.
 *
 * Sends a GET request to the download API endpoint with the specified filename.
 * Handles errors by displaying an alert with the error message.
 * If successful, triggers a browser download of the file.
 *
 * @param {string} name - The name of the file to download.
 */
export async function handleDownload(name) {
  const response = await fetch(`/api/manage_files/download?filename=${encodeURIComponent(name)}`, {
    method: "GET",
    credentials: "include"
  });
  if (!response.ok) {
    const errorMsg = await response.json().then(body => body.error);
    return alert(errorMsg);
  } else {
    const blob = await response.blob();
    const elem = document.createElement("a");
    elem.href = URL.createObjectURL(blob);
    elem.download = name;
    elem.click();
    URL.revokeObjectURL(elem.href);
  }
}