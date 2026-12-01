async function apiRequest(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(
        "The API returned an unreadable response. Check that the C# server is running.",
      );
    }
  }

  if (!response.ok) {
    const validationErrors = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : null;

    throw new Error(
      validationErrors ||
        data?.message ||
        data?.detail ||
        "The request failed. Please try again.",
    );
  }

  return data;
}

export function loadPackages() {
  return apiRequest("/packages");
}

export function trackPackage(trackingNumber) {
  return apiRequest(`/packages/${encodeURIComponent(trackingNumber)}`);
}

export function loadLockers() {
  return apiRequest("/lockers");
}

export function loadRecipients() {
  return apiRequest("/recipients");
}

export function createPackage(packageData) {
  return apiRequest("/packages", {
    method: "POST",
    body: JSON.stringify(packageData),
  });
}

export function claimPackage(trackingNumber) {
  return apiRequest(`/packages/${encodeURIComponent(trackingNumber)}/claim`, {
    method: "POST",
  });
}

export function updatePackageStatus(trackingNumber, status) {
  return apiRequest(`/packages/${encodeURIComponent(trackingNumber)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function confirmReceipt(trackingNumber, signedName) {
  return apiRequest(
    `/packages/${encodeURIComponent(trackingNumber)}/confirmation`,
    {
      method: "POST",
      body: JSON.stringify({ signedName }),
    },
  );
}

export function loadPreferences() {
  return apiRequest("/preferences");
}

export function savePreferences(preferences) {
  return apiRequest("/preferences", {
    method: "PUT",
    body: JSON.stringify(preferences),
  });
}
