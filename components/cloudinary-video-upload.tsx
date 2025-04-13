"use client";

interface CloudinaryVideoUploadProps {
  onChange: (url: string, name: string) => void;
}

export const CloudinaryVideoUpload = ({ onChange }: CloudinaryVideoUploadProps) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("filename", file.name);

    const res = await fetch("/api/upload/video", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (data.url) {
      onChange(data.url, data.name);
    }
  };

  return (
    <input
      type="file"
      accept="video/*"
      onChange={handleFileChange}
    />
  );
};
