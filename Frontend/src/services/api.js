const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

const parseError = async (response) => {
  try {
    const body = await response.json();
    return body?.error?.message || body?.message || `Request failed: ${response.status}`;
  } catch {
    return `Request failed: ${response.status}`;
  }
};

export const sendChatMessage = async (message) => {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json();
};
