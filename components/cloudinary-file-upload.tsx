"use client";

interface CloudinaryFileUploadProps {
  onChange: (url: string, name: string) => void;
}

export const CloudinaryFileUpload = ({ onChange }: CloudinaryFileUploadProps) => {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("filename", file.name); // 👈 Important pour conserver l'extension

    const res = await fetch("/api/upload/attachment", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (data.url && data.name) {
      onChange(data.url, data.name);
    }
  };

  return (
    <input
      type="file"
      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.png,.jpg"
      onChange={handleFileChange}
    />
  );
};
