export async function uploadAvatarToImgbb(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) {
    throw new Error("Avatar upload is not configured. Please set NEXT_PUBLIC_IMGBB_API_KEY.");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Avatar image must be 5 MB or smaller.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, {
    method: "POST",
    body: formData,
  });
  const data = (await response.json().catch(() => null)) as
    | { success?: boolean; data?: { url?: string } }
    | null;

  if (!response.ok || !data?.success || !data?.data?.url) {
    throw new Error("Avatar upload failed. Please try again.");
  }
  return data.data.url;
}
