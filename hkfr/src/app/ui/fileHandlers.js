export function handleFileChange(evt, options = {}, setFileUpload) {
  const selected = evt.target.files[0];
  if (selected) {
    const {maxSizeMB, permittedTypes} = options; // Use MIMEType for permittedTypes
    if (maxSizeMB && selected.size > maxSizeMB * 1024 * 1024) {
      evt.target.value = "";
      return alert(`File size exceeds limit. Max size allowed: ${maxSizeMB}MB.`);
    }
    if (permittedTypes && !permittedTypes.includes(file.type)) {
      evt.target.value = "";
      return alert(`Unsupported file type. Allowed types: ${permittedTypes}`);
    }
    setFileUpload(selected);
  }
}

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